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

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly hydraAdmin: HydraAdminService,
        private readonly credentialsService: CredentialsService,
        private readonly connectionService: UsersConnectionService,
        private readonly sessionStore: SessionStoreService,
        private readonly appService: ApplicationsService
    ) {}

    @Post()
    @ApiOperation({ summary: "Valid the credentials and confirm login to Hydra" })
    async postLogin(@Query('login_challenge') challenge: string, @Body() dto: LoginDto, @Res() res: Response) {    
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
        return res.redirect(redirect_to);
    }

    @Get('google')
    @ApiOperation({ summary: 'Create application' })
    googleAuth(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response,) {
        passport.authenticate('google', {
            scope: ['email', 'profile'],
            state: challenge, // le login_challenge voyage dans le param OAuth `state`
        })(req, res);
    }

    @Get()
    @ApiOperation({ summary: 'Receive login_challenge from Hydra' })
    async getLogin(@Query('login_challenge') challenge: string, @Res() res: Response) {
        const loginRequest = await this.hydraAdmin.getLoginRequest(challenge);

        if (loginRequest.skip) {
            const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(
                challenge,
                loginRequest.subject,
            );
            return res.redirect(redirect_to);
        }

        return res.redirect(`${process.env.FRONTEND_URL}/login?login_challenge=${challenge}&client_name=${loginRequest.client.client_name}`);
        
        // show the view
        // return res.render('login', { challenge, clientName: loginRequest.client.client_name });
    }

    @Get('google/callback')
    @ApiOperation({ summary: 'Create application' })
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