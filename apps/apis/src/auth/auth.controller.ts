import { Body, Controller, Get, Inject, Post, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from 'express';
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CredentialsService } from "../credentials/credentials.service";
import { LoginDto } from "./dto/login.dto";
import { HydraAdminService, IdentityType } from "../hydra/hydra-admin.service";
import passport from "passport";
import { ApplicationsService } from "../applications/applications.service";
import { OauthController } from "./oauth.controller";
import { UsersService } from "../users/users.service";
import { DevelopersService } from "../users/developers/developers.service";
import { LogsService } from "../logs/logs.service";
import * as jwt from 'jsonwebtoken';
import { UsersConnectionService } from "../connections/end-users/users-connection.service";
import { DevelopersConnectionService } from "../connections/developers/developers-connection.service";
import { AuthenticatedActor } from "./decorator/current-actor.decorator";
import { HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE } from "../hydra/hydra.module";
import { AuthorizeSession, CodeSession } from "./oauth-sessions.type";
import { SessionStoreService } from "./redis/session-store.service";
import { generateCodeChallenge } from "../utils/PKCE";
import { RateLimit } from "../utils/security/rate-limit";


export function resolveIdentityType(clientId: string): IdentityType {
    return clientId === process.env.HYDRA_DEVELOPER_CLIENT_ID ? 'developer' : 'user';
}

@ApiTags('Authentication')
@Controller()
export class AuthController {
    constructor(
        @Inject(HYDRA_DEVELOPER_SERVICE)
        private readonly hydraDeveloper: HydraAdminService,
        
        @Inject(HYDRA_PUBLIC_SERVICE)
        private readonly hydraPublic: HydraAdminService,

        private readonly credentialsService: CredentialsService,
        private readonly userConnService: UsersConnectionService,
        private readonly devConnService: DevelopersConnectionService,
        private readonly oauthController: OauthController,
        private readonly appService: ApplicationsService,
        private readonly userService: UsersService,
        private readonly devService: DevelopersService,
        private readonly logsService: LogsService,
        private readonly sessionStore: SessionStoreService,
    ) {}

    @Get('developer/logout')
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: 'Revoke token in hydra and remove it from locally, then handle Hydra logout challenge' })
    async getLogoutDeveloper(@Query('logout_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.handleLogout(this.hydraDeveloper, 'developer', challenge, req, res);
    }

    @Get('public/logout')
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: 'Revoke token in hydra and remove it from locally, then handle Hydra logout challenge' })
    async getLogoutPublic(@Query('logout_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.handleLogout(this.hydraPublic, 'user', challenge, req, res);
    }

    private async handleLogout(hydra: HydraAdminService, identityType: IdentityType, challenge: string, req: Request, res: Response) {
        console.log('GET LOGOUT CALLED');

        const isDeveloper = identityType === 'developer';
        const cookieName = isDeveloper ? 'dev_refresh_token' : 'user_refresh_token';
        const cookiePath = isDeveloper ? '/developer/auth/token/refresh' : '/public/auth/token/refresh';
        const hydraPublicUrl = isDeveloper ? process.env.HYDRA_DEVELOPER_PUBLIC_URL : process.env.HYDRA_PUBLIC_PUBLIC_URL;
        const frontUrl = isDeveloper ? process.env.DASHBOARD_FRONT_URL : process.env.PUBLIC_AUTH_FRONT_URL;

        if (!challenge) {
            console.log('redirecting to oauth2/logout...');
            return res.redirect(`${hydraPublicUrl}/oauth2/sessions/logout`);
        }
        console.log('Logout challenge generated');
        
        const refreshToken = req.cookies?.[cookieName];
        if (refreshToken) {
            try {
                await hydra.revokeToken({
                    token: refreshToken,
                    tokenTypeHint: 'refresh_token',
                });

                console.log('Refresh token revoked');
            } catch (error) {
                console.error('Error revoking refresh token:', error);
            }
        } else {
            console.log('No refresh token cookie found');
        }

        res.clearCookie(cookieName, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: cookiePath,
        });
        console.log('Refresh token cookie cleared');

        try {
            await hydra.getLogoutRequest(challenge);

            const { redirect_to } = await hydra.acceptLogoutRequest(challenge);
            return res.redirect(redirect_to);
        } catch (error) {
            console.error('Hydra logout error:', error);
            return res.redirect(`${frontUrl}/login?error=logout_failed`,);
        }
    }

    // @Post('logout/local')
    // @ApiOperation({ summary: 'Revoke refresh token and clear authentication cookie' })
    // async localLogout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    //     console.log('LOCAL LOGOUT CALLED');
    //     const refreshToken = req.cookies?.['refresh_token'];

    //     if (refreshToken) {
    //         try {
    //             await this.hydraAdmin.revokeToken({
    //                 token: refreshToken,
    //                 tokenTypeHint: 'refresh_token',
    //             });

    //             console.log('Refresh token revoked');
    //         } catch (error) {
    //             console.error(
    //                 'Unable to revoke refresh token:',
    //                 error,
    //             );
    //         }
    //     }

    //     res.clearCookie('refresh_token', {
    //         httpOnly: true,
    //         secure: true,
    //         sameSite: 'strict',
    //         path: '/auth/token/refresh',
    //     });

    //     return { success: true };
    // }

    private async resolveTenantId(clientId: string, identityType: IdentityType): Promise<string> {
        // if (identityType === 'developer') return;
        return this.appService.findTenantIdByHydraClientId(clientId);
    }
    
    private errorRedirectFor(identityType: IdentityType, errorCode: string): string {
        const base = identityType === 'developer' ? process.env.DASHBOARD_FRONT_URL : process.env.PUBLIC_AUTH_FRONT_URL;
        return `${base}/auth?error=${errorCode}`;
    }

    private async withPromptLogin(requestUrl: string): Promise<string> {
        const url = new URL(requestUrl);
        url.searchParams.set('prompt', 'login');
        return url.toString();
    }

    @Get('developer/auth')
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: 'Receive login_challenge from Hydra' })
    async getLoginDeveloper(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.handleGetLogin(this.hydraDeveloper, 'developer', challenge, req, res);
    }

    @Get('public/auth')
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: 'Receive login_challenge from Hydra' })
    async getLoginPublic(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.handleGetLogin(this.hydraPublic, 'user', challenge, req, res);
    }

    private async handleGetLogin(hydra: HydraAdminService, identityType: IdentityType, challenge: string, req: Request, res: Response) {
        console.log("GET LOGIN CALLED");

        const loginRequest = await hydra.getLoginRequest(challenge);
        const sessionId = req.cookies?.['idlink_session'];
        if (!sessionId) {
            console.error('No idlink_session cookie found during getLogin.');
            return res.redirect(this.errorRedirectFor(identityType, 'missing_session'));
        }
        
        const authorizeSession = await this.sessionStore.get<AuthorizeSession>(sessionId);
        if (!authorizeSession) {
            console.error('idlink_session cookie present but session expired/not found.');
            return res.redirect(this.errorRedirectFor(identityType, 'session_expired'));
        }
        const realClientId = authorizeSession.clientId;

        console.log("FROM GET LOGIN: "+identityType);
        if (loginRequest.skip) {            
            const subjectExists = identityType === 'developer'
                ? await this.devService.findById(loginRequest.subject)
                : await this.userService.findById(loginRequest.subject);

            if (!subjectExists) {
                console.warn(`Skip requested for unknown subject=${loginRequest.subject}, forcing re-login`);
                return res.redirect(await this.withPromptLogin(loginRequest.challenge));
            }

            console.log("SKIPPED");
            const idTenant = await this.resolveTenantId(realClientId, identityType);
            const { redirect_to } = await hydra.acceptLoginRequest(challenge, loginRequest.subject, { context: { identityType, idTenant } });
            return res.redirect(redirect_to);
        }

        const params = new URLSearchParams({
            login_challenge: challenge,
            client_name: loginRequest.client.client_name ?? '',
        });

        // Login to dashboard
        if (identityType === 'developer') {
            console.log("LOGIN TO DASHBOARD");
            return res.redirect(`${process.env.DASHBOARD_FRONT_URL}/auth?${params.toString()}`);
        }

        // Public end-user login
        console.log("LOGIN TO PUBLIC AUTH");
        const idApp = (await this.appService.findByClientId(realClientId)).idApplication;
        params.set('id_application', idApp);

        const url = `${process.env.PUBLIC_AUTH_FRONT_URL}/auth?${params.toString()}`;
        console.log(url);

        return res.redirect(url);
    }



    @Post('developer/login')
    @RateLimit('LOGIN')
    @ApiOperation({ summary: "Valid the credentials whether from dashboard or public auth and confirm login to Hydra" })
    async postLoginDeveloper(@Query('login_challenge') challenge: string, @Body() dto: LoginDto) {
        return this.handlePostLogin(this.hydraDeveloper, 'developer', challenge, dto);
    }

    @Post('public/login')
    @RateLimit('LOGIN')
    @ApiOperation({ summary: "Valid the credentials whether from dashboard or public auth and confirm login to Hydra" })
    async postLoginPublic(@Query('login_challenge') challenge: string, @Body() dto: LoginDto) {
        return this.handlePostLogin(this.hydraPublic, 'user', challenge, dto);
    }

    private async handlePostLogin(hydra: HydraAdminService, identityType: IdentityType, challenge: string, dto: LoginDto) {    
        console.log("POST LOGIN CALLED");
        
        const loginRequest = await hydra.getLoginRequest(challenge);
        const idTenant = await this.resolveTenantId(loginRequest.client.client_id, identityType);
        const remember = 7200;

        if (identityType === 'developer') {
            console.log("dev log");
            const dev = await this.credentialsService.validateDevCredentials(dto.email, dto.password);
            
            const selfActor: AuthenticatedActor = { type: 'developer', id: dev.idDeveloper, roles: [] };
            await this.devService.update(dev.idDeveloper, { latestLog: new Date().toISOString() }, selfActor);
            await this.devConnService.link({
                idDeveloper: dev.idDeveloper,
                provider: 'local',
                providerId: dev.idDeveloper,
                emailAtProvider: dev.email!,
            }, selfActor);

            const { redirect_to } = await hydra.acceptLoginRequest(challenge, dev.idDeveloper, {
                context: { identityType: identityType, idTenant }, rememberFor: remember
            });

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'SYSTEM',
                description: `Developer login: "${dev.email}"`,
                entityType: 'developers',
                entityId: dev.idDeveloper,
                idTenant,
                actorType: 'developer',
                actorId: dev.idDeveloper,
            });
            return redirect_to;
        }

        const user = await this.credentialsService.validateUserCredentials(dto.email, dto.password, idTenant);

        const selfActor: AuthenticatedActor = { type: 'user', id: user.idUser, roles: [] };
        await this.userService.updateForActor(user.idUser, { latestLog: new Date() }, selfActor);
        await this.userConnService.link({
            idUser: user.idUser,
            provider: 'local',
            providerId: user.idUser,
            emailAtProvider: user.email!,
        }, selfActor);

        const { redirect_to } = await hydra.acceptLoginRequest(challenge, user.idUser, {
            context: { identityType: identityType, idTenant }, rememberFor: remember
        });
        
        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'SYSTEM',
            description: `User login: "${user.email}"`,
            entityType: 'users',
            idTenant,
            entityId: user.idUser,
            actorType: 'user',
            actorId: user.idUser,
        });
        return redirect_to;
    }


    
    
    @Post('auth/token')
    @RateLimit('TOKEN_EXCHANGE')
    @ApiOperation({ summary: 'Exchanges IDLink code for the tokens' })
    async token(@Query('code') code: string, @Query('code_verifier') codeVerifier: string, @Res({ passthrough: true }) res: Response) {
        try {
            console.log("AUTH TOKEN CALLED");
            
            const stored = await this.sessionStore.getAndDelete<CodeSession>(`code:${code}`);
            if (!stored) {
                throw new UnauthorizedException('Invalid or expired code.');
            }

            const clientId = stored.clientId;
            const identityType = resolveIdentityType(clientId);
            console.log(identityType);
            
            const isDeveloper = identityType === 'developer';
            const cookieName = isDeveloper ? 'dev_refresh_token' : 'user_refresh_token';
            const cookiePath = isDeveloper ? '/developer/auth/token/refresh' : '/public/auth/token/refresh';

            const token = await this.exchangeCodeForTokens({stored, codeVerifier, code});
            
            // console.log(token.refreshToken);
            res.cookie(cookieName, token.refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: cookiePath,
                maxAge: 7 * 24 * 3600 * 1000,
            });

            return {
                accessToken: token.accessToken,
                idToken: token.idToken,
                tokenType: token.tokenType,
                expiresIn: token.expiresIn,
            };
        }
        catch(err: any) {
            console.error('Error in token exchange:', err);
            throw new UnauthorizedException('Token exchange failed.');
        }
    }
    
    private async exchangeCodeForTokens({ stored, codeVerifier, code }: { stored: CodeSession; codeVerifier?: string; code: string }) {
        // console.log("DTO: "+JSON.stringify({stored, code}));
        
        // check if app actually exists
        await this.appService.findByClientId(stored.clientId);
        
       if (!codeVerifier || !stored.codeChallenge) {
            throw new UnauthorizedException('Missing code_verifier.');
        }
        const computedChallenge = await generateCodeChallenge(codeVerifier);
        if (computedChallenge !== stored.codeChallenge) {
            throw new UnauthorizedException('Invalid code_verifier.');
        }
                
        console.log('avant return finale');
        await this.sessionStore.delete(`code:${code}`);

        return {
            accessToken: stored.hydraTokens.access_token,
            refreshToken: stored.hydraTokens.refresh_token,
            idToken: stored.hydraTokens.id_token,
            tokenType: 'Bearer',
            expiresIn: 3600,
        };
    }



    @Post('auth/token/revoke')
    @RateLimit('TOKEN_REVOKE')
    @ApiOperation({ summary: 'Revoke access or refresh token' })
    async revokeToken(@Body() dto: { clientId: string; token: string; tokenTypeHint?: 'access_token' | 'refresh_token' }, @Res({ passthrough: true }) res: Response) {
        await this.appService.validateApp(dto.clientId);
        const identityType = resolveIdentityType(dto.clientId);
        const hydra = identityType === 'developer' ? this.hydraDeveloper : this.hydraPublic;

        if (dto.tokenTypeHint === 'refresh_token') {
            const cookieName = identityType === 'developer' ? 'dev_refresh_token' : 'user_refresh_token';
            const path = identityType === 'developer' ? '/developer/auth/token/refresh' : '/public/auth/token/refresh';
            res.clearCookie(cookieName, { path: path });
        }

        await hydra.revokeToken({
            token: dto.token,
            tokenTypeHint: dto.tokenTypeHint,
        });

        return;
    }


    @Post('/developer/auth/token/refresh')
    @RateLimit('TOKEN_REFRESH')
    @ApiOperation({ summary: 'Generate new token when old one expired' })
    async refreshTokenDeveloper(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        return this.handleRefreshToken(this.hydraDeveloper, 'dev_refresh_token', '/developer/auth/token/refresh', req, res);
    }

    @Post('/public/auth/token/refresh')
    @RateLimit('TOKEN_REFRESH')
    @ApiOperation({ summary: 'Generate new token when old one expired' })
    async refreshTokenPublic(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        return this.handleRefreshToken(this.hydraPublic, 'user_refresh_token', '/public/auth/token/refresh', req, res);
    }

    async handleRefreshToken(hydra: HydraAdminService, cookieName: string, cookiePath: string, req: Request, res: Response) {
        console.log("REFRESH TOKEN CALLED");

        const refreshToken = req.cookies[cookieName];
        if (!refreshToken) throw new UnauthorizedException('No refresh token.');

        const newTokens = await hydra.refreshToken(refreshToken);
        try {
            res.cookie(cookieName, newTokens.refresh_token, {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: cookiePath,
                maxAge: 7 * 24 * 3600 * 1000,
            });

            return {
                accessToken: newTokens.access_token,
                tokenType: newTokens.token_type,
                expiresIn: newTokens.expires_in
            };
        } catch (error) {
            console.log(error);        
        }
    }




    private signState(payload: { challenge: string; identityType: IdentityType, idTenant?: string}): string {
        return jwt.sign(payload, process.env.OAUTH_STATE_SECRET!, { expiresIn: '10m' });
    }

    private verifyState(state: string): { challenge: string; identityType: IdentityType, idTenant?: string } {
        return jwt.verify(state, process.env.OAUTH_STATE_SECRET!, { algorithms: ['HS256'] }) as any;
    }

    private async initiateOAuthProvider(
        hydra: HydraAdminService,
        expectedIdentityType: IdentityType,
        provider: 'google' | 'facebook',
        challenge: string,
        req: Request,
        res: Response,
    ) {
        if (!challenge) {
            return res.redirect('/login?error=missing_challenge');
        }

        let idTenant: string | undefined;
        try {
            const loginRequest = await hydra.getLoginRequest(challenge);
            const clientId = loginRequest.client.client_id;
            // console.error('CLIENT ID: ', clientId);

            const actualIdentityType = resolveIdentityType(clientId);

            if (actualIdentityType !== expectedIdentityType) {
                console.error(`identityType mismatch: route=${expectedIdentityType}, resolved=${actualIdentityType}`);
                return res.redirect('/login?error=invalid_challenge');
            }

            idTenant = await this.resolveTenantId(clientId, actualIdentityType);
        } catch (error) {
            console.error('Error resolving Hydra login request:', error);
            return res.redirect('/login?error=invalid_challenge');
        }

        const state = this.signState({ challenge, identityType: expectedIdentityType, idTenant });

        passport.authenticate(provider, {
            scope: provider === 'google' ? ['email', 'profile'] : ['email', 'public_profile'],
            state,
        })(req, res);
    }

    // GOOGLE
    @Get('auth/developer/google')
    @RateLimit('SOCIAL_START')
    @ApiOperation({ summary: 'Google callback' })
    async googleAuthDeveloper(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.initiateOAuthProvider(this.hydraDeveloper, 'developer', 'google', challenge, req, res);
    }

    @Get('auth/public/google')
    @RateLimit('SOCIAL_START')
    @ApiOperation({ summary: 'Google callback' })
    async googleAuthPublic(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.initiateOAuthProvider(this.hydraPublic, 'user', 'google', challenge, req, res);
    }

    @Get('auth/google/callback')
    @RateLimit('OAUTH_FLOW')
    googleCallback(@Req() req: Request, @Res() res: Response) {
        passport.authenticate('google', { session: false }, async (err, externalProfile, info) => {
            try {
                if (err || !externalProfile) {
                    return res.redirect('/login?error=google_auth_failed');
                }

                const rawState = req.query.state as string;
                if (!rawState) {
                    return res.redirect('/login?error=missing_state');
                }
                
                let challenge: string;
                let identityType: IdentityType;
                let idTenant: string | undefined;
                try {
                    ({ challenge, identityType, idTenant } = this.verifyState(rawState));
                } catch {
                    return res.redirect('/login?error=invalid_state');
                }

                const hydra = identityType === 'developer' ? this.hydraDeveloper : this.hydraPublic;
                if (identityType === 'developer') {
                    const dev = await this.devConnService.findOrCreateDeveloperConnection(externalProfile, idTenant);
                    const { redirect_to } = await hydra.acceptLoginRequest(challenge, dev.idDeveloper, { context: {identityType, idTenant } });
                    return res.redirect(redirect_to);
                }

                if (identityType === 'user') {
                    const user = await this.userConnService.findOrCreateUserConnection(externalProfile, idTenant);
                    const { redirect_to } = await hydra.acceptLoginRequest(challenge, user.idUser, { context: {identityType, idTenant } });
                    return res.redirect(redirect_to);
                }
            }
            catch (error) {
                console.error('Error login Hydra:', error);
                if (res.headersSent) return;
                return res.redirect('/login?error=hydra_login_failed');
            }
        })(req, res);
    }


    // FACEBOOK
   @Get('auth/developer/facebook')
    @RateLimit('SOCIAL_START')
    @ApiOperation({ summary: 'Facebook callback' })
    async facebookAuthDeveloper(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.initiateOAuthProvider(this.hydraDeveloper, 'developer', 'facebook', challenge, req, res);
    }

    @Get('auth/public/facebook')
    @RateLimit('SOCIAL_START')
    @ApiOperation({ summary: 'Facebook callback' })
    async facebookAuthPublic(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        return this.initiateOAuthProvider(this.hydraPublic, 'user', 'facebook', challenge, req, res);
    }

    @Get('auth/facebook/callback')
    @RateLimit('OAUTH_FLOW')
    facebookCallback(@Req() req: Request, @Res() res: Response) {
        passport.authenticate('facebook', { session: false }, async (err, externalProfile, info) => {
            try {
                if (err || !externalProfile) {
                    return res.redirect('/login?error=facebook_auth_failed');
                }

                const rawState = req.query.state as string;
                if (!rawState) {
                    return res.redirect('/login?error=missing_state');
                }

                let challenge: string;
                let identityType: IdentityType;
                let idTenant: string | undefined;
                try {
                    ({ challenge, identityType, idTenant } = this.verifyState(rawState));
                } catch {
                    return res.redirect('/login?error=invalid_state');
                }

                const hydra = identityType === 'developer' ? this.hydraDeveloper : this.hydraPublic;
                if (identityType === 'developer') {
                    const dev = await this.devConnService.findOrCreateDeveloperConnection(externalProfile, idTenant);
                    const { redirect_to } = await hydra.acceptLoginRequest(challenge, dev.idDeveloper, { context: { identityType, idTenant } });
                    return res.redirect(redirect_to);
                }

                if (identityType === 'user') {
                    const user = await this.userConnService.findOrCreateUserConnection(externalProfile, idTenant);
                    const { redirect_to } = await hydra.acceptLoginRequest(challenge, user.idUser, { context: { identityType, idTenant } });
                    return res.redirect(redirect_to);
                }
            } catch (error) {
                console.error('Error login Hydra (facebook):', error);
                if (res.headersSent) return;
                return res.redirect('/login?error=hydra_login_failed');
            }
        })(req, res);
    }
}