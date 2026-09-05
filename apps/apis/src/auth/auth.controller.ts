import { Body, Controller, Get, Post, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from 'express';
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CredentialsService } from "../credentials/credentials.service";
import { LoginDto } from "./login.dto";
import { HydraAdminService } from "../hydra/hydra-admin.service";
import passport from "passport";
import { UsersConnectionService } from "../users/users-connection.service";
import { SessionStoreService } from "./redis/session-store.service";
import { ApplicationsService } from "../applications/applications.service";
import { OauthController } from "./oauth.controller";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly hydraAdmin: HydraAdminService,
        private readonly credentialsService: CredentialsService,
        private readonly connectionService: UsersConnectionService,
        private readonly oauthController: OauthController,
        private readonly appService: ApplicationsService
        // private readonly sessionStore: SessionStoreService
    ) {}

    @Get()
    @ApiOperation({ summary: 'Receive login_challenge from Hydra' })
    async getLogin(@Query('login_challenge') challenge: string, @Res() res: Response) {
        console.log("GET LOGIN CALLED");
        const loginRequest = await this.hydraAdmin.getLoginRequest(challenge);
        
        if (loginRequest.skip) {
            console.log("SKIPPED");
            const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(
                challenge,
                loginRequest.subject,
            );
            return res.redirect(redirect_to);
        }

        return res.redirect(`${process.env.FRONT_URL}/auth?login_challenge=${challenge}&client_name=${loginRequest.client.client_name}`);
    }


    @Post()
    @ApiOperation({ summary: "Valid the credentials and confirm login to Hydra" })
    async postLogin(@Query('login_challenge') challenge: string, @Body() dto: LoginDto) {    
        console.log("POST LOGIN CALLED");
        const user = await this.credentialsService.validateCredentials(dto.email, dto.password);
        await this.connectionService.link(
            {
                idUser: user.idUser,
                provider: 'local',
                providerId: user.idUser,
                emailAtProvider: user.email
            }
        );

        const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, user.idUser);
        return redirect_to;
    }

    
    @Post('token')
    @ApiOperation({ summary: 'Duplicate get token cause this is the dashboard backend. It exchanges the IDLink code for the tokens' })
    // async token(@Body() dto: {clientId: string; code: string}) {
    async token(@Query('clientId') clientId: string,@Query('code') code: string, @Res({ passthrough: true }) res: Response) {
        console.log("AUTH TOKEN CALLED");
        const clientSecret = process.env.HYDRA_CLIENT_SECRET;
        const token = await this.oauthController.token({clientId, clientSecret: clientSecret!, code});
        
        res.cookie('refresh_token', token.refresh_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/auth/token/refresh',
            maxAge: 7 * 24 * 3600 * 1000,
        });

        return {
            access_token: token.access_token,
            id_token: token.id_token,
            token_type: token.token_type,
            expires_in: token.expires_in,
        };
    }


    @Post('token/revoke')
    @ApiOperation({ summary: 'Revoke an access or refresh token' })
    async revokeToken(@Body() dto: { clientId: string; clientSecret?: string; token: string; tokenTypeHint?: 'access_token' | 'refresh_token' }, @Res({ passthrough: true }) res: Response) {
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
    @ApiOperation({ summary: 'Give new refresh  token when expired' })
    async refreshToken(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        console.log("REFRESH TOKEN CALLED");
        const refreshToken = req.cookies['refresh_token'];
        if (!refreshToken) throw new UnauthorizedException('No refresh token.');

        const newTokens = await this.hydraAdmin.refreshToken(refreshToken);

        res.cookie('refresh_token', newTokens.refresh_token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/auth/token/refresh',
            maxAge: 7 * 24 * 3600 * 1000,
        });

        return {
            access_token: newTokens.access_token,
            token_type: newTokens.access_token,
            expires_in: newTokens.expires_in
        };
    }



    @Get('google')
    @ApiOperation({ summary: 'Get authorization for google' })
    googleAuth(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response,) {
        passport.authenticate('google', {
            scope: ['email', 'profile'],
            state: challenge, // le login_challenge voyage dans le param OAuth `state`
        })(req, res);
    }


    @Get('google/callback')
    @ApiOperation({ summary: 'Google callback' })
    googleCallback(@Req() req: Request, @Res() res: Response) {
        const reqId = Math.random().toString(36).slice(2);
        console.log(`[${reqId}] googleCallback called, query:`, res.headersSent);

        passport.authenticate('google', { session: false }, async (err, externalProfile, info) => {
            try {
                if (err || !externalProfile) {
                    return res.redirect('/login?error=google_auth_failed');
                }

                const challenge = req.query.state as string;
                if (!challenge) {
                    return res.redirect('/login?error=missing_challenge');
                }

                const user = await this.connectionService.findOrCreateUserConnection(externalProfile);

                const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, user.idUser);
                return res.redirect(redirect_to);
            }
            catch (error) {
                console.error('Error login Hydra:', error);
                if (res.headersSent) return;
                return res.redirect('/login?error=hydra_login_failed');
            }
        })(req, res);
    }
}