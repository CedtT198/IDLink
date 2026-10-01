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

@ApiTags('Authentication')
@Controller()
export class AuthController {
    constructor(
        @Inject(HYDRA_DEVELOPER_SERVICE) private readonly hydraDeveloper: HydraAdminService,
        @Inject(HYDRA_PUBLIC_SERVICE) private readonly hydraPublic: HydraAdminService,
        private readonly hydraAdmin: HydraAdminService,
        private readonly credentialsService: CredentialsService,
        private readonly userConnService: UsersConnectionService,
        private readonly devConnService: DevelopersConnectionService,
        private readonly oauthController: OauthController,
        private readonly appService: ApplicationsService,
        private readonly userService: UsersService,
        private readonly devService: DevelopersService,
        private readonly logsService: LogsService,
    ) {}

    @Get('logout')
    @ApiOperation({ summary: 'Revoke token in hydra and remove it from locally, then handle Hydra logout challenge' })
    async getLogout(@Query('logout_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        console.log('GET LOGOUT CALLED');

        if (!challenge) {
            console.log('redirecting to oauth2/logout...');
            return res.redirect(`${process.env.HYDRA_PUBLIC_URL}/oauth2/sessions/logout`);
        }
        console.log('Logout challenge generated');
        
        const refreshToken = req.cookies?.['refresh_token'];
        if (refreshToken) {
            try {
                await this.hydraAdmin.revokeToken({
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

        res.clearCookie('refresh_token', {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/auth/token/refresh',
        });
        console.log('Refresh token cookie cleared');

        try {
            const logoutRequest = await this.hydraAdmin.getLogoutRequest(challenge);
            console.log('Hydra logout request:', logoutRequest);

            const { redirect_to } = await this.hydraAdmin.acceptLogoutRequest(challenge);
            return res.redirect(redirect_to);
        } catch (error) {
            console.error('Hydra logout error:', error);
            return res.redirect(`${process.env.DASHBOARD_FRONT_URL}/login?error=logout_failed`,);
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

    private resolveIdentityType(clientId: string): IdentityType {
        return clientId === process.env.HYDRA_CLIENT_ID ? 'developer' : 'user';
    }

    private async resolveTenantId(clientId: string, identityType: IdentityType): Promise<string> {
        // if (identityType === 'developer') return;
        return this.appService.findTenantIdByHydraClientId(clientId);
    }

    private async withPromptLogin(requestUrl: string): Promise<string> {
        const url = new URL(requestUrl);
        url.searchParams.set('prompt', 'login');
        return url.toString();
    }

    @Get('developer/auth')
    @ApiOperation({ summary: 'Receive login_challenge from Hydra' })
    async getLoginDeveloper(@Query('login_challenge') challenge: string, @Res() res: Response) {
        return this.handleGetLogin(this.hydraDeveloper, 'developer', challenge, res);
    }

    @Get('public/auth')
    @ApiOperation({ summary: 'Receive login_challenge from Hydra' })
    async getLoginPublic(@Query('login_challenge') challenge: string, @Res() res: Response) {
        return this.handleGetLogin(this.hydraPublic, 'user', challenge, res);
    }

    private async handleGetLogin(hydra: HydraAdminService, identityType: 'developer' | 'user', challenge: string, res: Response) {
        console.log("GET LOGIN CALLED");

        const loginRequest = await this.hydraAdmin.getLoginRequest(challenge);

        // const identityType = this.resolveIdentityType(loginRequest.client.client_id);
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
            const idTenant = await this.resolveTenantId(loginRequest.client.client_id, identityType);
            const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, loginRequest.subject, { context: { identityType, idTenant } });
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
        const idApp = (await this.appService.findByClientId(loginRequest.client.client_id)).idApplication;
        params.set('id_application', idApp);
        return res.redirect(`${process.env.AUTH_FRONT_URL}/auth?${params.toString()}`);
    }


    

    @Post()
    @ApiOperation({ summary: "Valid the credentials whether from dashboard or public auth and confirm login to Hydra" })
    async postLogin(@Query('login_challenge') challenge: string, @Body() dto: LoginDto) {    
        console.log("POST LOGIN CALLED");
        
        const loginRequest = await this.hydraAdmin.getLoginRequest(challenge);
        const identityType = this.resolveIdentityType(loginRequest.client.client_id);
        
        const idTenant = await this.resolveTenantId(loginRequest.client.client_id, identityType);

        const remember = 7200;

        if (identityType === 'developer') {
            console.log("dev log");
            const dev = await this.credentialsService.validateDevCredentials(dto.email, dto.password);
            
            const selfActor: AuthenticatedActor = { type: 'developer', id: dev.idDeveloper, roles: [] };
            await this.devService.update(dev.idDeveloper, { latestLog: new Date() }, selfActor);
            await this.devConnService.link({
                idDeveloper: dev.idDeveloper,
                provider: 'local',
                providerId: dev.idDeveloper,
                emailAtProvider: dev.email!,
            }, selfActor);

            const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, dev.idDeveloper, {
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

        const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, user.idUser, {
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


    
    @Post('token')
    @ApiOperation({ summary: 'Exchanges IDLink code for the tokens' })
    // async token(@Body() dto: {clientId: string; code: string}) {
    async token(
        @Query('clientId') clientId: string,
        @Query('code') code: string,
        @Res({ passthrough: true }) res: Response
    ) {
        console.log("AUTH TOKEN CALLED");
        const clientSecret = process.env.HYDRA_CLIENT_SECRET;
        const token = await this.oauthController.token({clientId, clientSecret: clientSecret!, code});
        
        console.log(token.refreshToken);
        res.cookie('refresh_token', token.refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/auth/token/refresh',
            maxAge: 7 * 24 * 3600 * 1000,
        });

        return {
            accessToken: token.accessToken,
            idToken: token.idToken,
            tokenType: token.tokenType,
            expiresIn: token.expiresIn,
        };
    }



    @Post('token/revoke')
    @ApiOperation({ summary: 'Revoke access or refresh token' })
    async revokeToken(@Body() dto: { clientId: string; token: string; tokenTypeHint?: 'access_token' | 'refresh_token' }, @Res({ passthrough: true }) res: Response) {
        await this.appService.validateApp(dto.clientId);

        if (dto.tokenTypeHint === 'refresh_token') {
            res.clearCookie('refresh_token', { path: '/auth/token/refresh' });
        }

        await this.hydraAdmin.revokeToken({
            token: dto.token,
            tokenTypeHint: dto.tokenTypeHint,
        });

        return;
    }



    @Post('token/refresh')
    @ApiOperation({ summary: 'Generate new token when old one expired' })
    async refreshToken(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        console.log("REFRESH TOKEN CALLED");
        const refreshToken = req.cookies['refresh_token'];
        if (!refreshToken) throw new UnauthorizedException('No refresh token.');

        const newTokens = await this.hydraAdmin.refreshToken(refreshToken);
        try {
            res.cookie('refresh_token', newTokens.refresh_token, {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                path: '/auth/token/refresh',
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
        return jwt.verify(state, process.env.OAUTH_STATE_SECRET!) as any;
    }


    // GOOGLE
    @Get('google')
    @ApiOperation({ summary: 'Get authorization for google' })
    async googleAuth(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        if (!challenge) {
            return res.redirect('/login?error=missing_challenge');
        }

        let identityType: IdentityType;
        let idTenant: string | undefined;
        try {
            const loginRequest = await this.hydraAdmin.getLoginRequest(challenge);
            const clientId = loginRequest.client.client_id;

            identityType = this.resolveIdentityType(clientId);
            idTenant = await this.resolveTenantId(clientId, identityType);
        } catch (error) {
            console.error('Error resolving Hydra login request:', error);
            return res.redirect('/login?error=invalid_challenge');
        }

        const state = this.signState({ challenge, identityType, idTenant });

        passport.authenticate('google', {
            scope: ['email', 'profile'],
            state,
        })(req, res);
    }

    @Get('google/callback')
    @ApiOperation({ summary: 'Google callback' })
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

                if (identityType === 'developer') {
                    const dev = await this.devConnService.findOrCreateDeveloperConnection(externalProfile, idTenant);
                    const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, dev.idDeveloper, { context: {identityType, idTenant } });
                    return res.redirect(redirect_to);
                }

                if (identityType === 'user') {
                    const user = await this.userConnService.findOrCreateUserConnection(externalProfile, idTenant);
                    const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, user.idUser, { context: {identityType, idTenant } });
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
    @Get('facebook')
    @ApiOperation({ summary: 'Get authorization for facebook' })
    async facebookAuth(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response) {
        if (!challenge) {
            return res.redirect('/login?error=missing_challenge');
        }

        let identityType: IdentityType;
        let idTenant: string | undefined;
        try {
            const loginRequest = await this.hydraAdmin.getLoginRequest(challenge);
            const clientId = loginRequest.client.client_id;

            identityType = this.resolveIdentityType(clientId);
            idTenant = await this.resolveTenantId(clientId, identityType);
        } catch (error) {
            console.error('Error resolving Hydra login request:', error);
            return res.redirect('/login?error=invalid_challenge');
        }

        const state = this.signState({ challenge, identityType, idTenant });

        passport.authenticate('facebook', {
            scope: ['email', 'public_profile'],
            state,
        })(req, res);
    }

    @Get('facebook/callback')
    @ApiOperation({ summary: 'Facebook callback' })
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

                if (identityType === 'developer') {
                    const dev = await this.devConnService.findOrCreateDeveloperConnection(externalProfile, idTenant);
                    const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, dev.idDeveloper, { context: { identityType, idTenant } });
                    return res.redirect(redirect_to);
                }

                if (identityType === 'user') {
                    const user = await this.userConnService.findOrCreateUserConnection(externalProfile, idTenant);
                    const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, user.idUser, { context: { identityType, idTenant } });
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