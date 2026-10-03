import { Body, Controller, Get, Inject, Post, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from 'express';
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { HydraAdminService } from "../hydra/hydra-admin.service";
import { generateCodeChallenge, generateRandomString } from "../utils/PKCE";
import { SessionStoreService } from "./redis/session-store.service";
import { ApplicationsService } from "../applications/applications.service";
import { AuthorizeSession, CodeSession } from "./oauth-sessions.type";
import { TokenDto } from "./dto/token.dto";
import { HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE } from "../hydra/hydra.module";
import { resolveIdentityType } from "./auth.controller";

@ApiTags('Oauth2')
@Controller()
export class OauthController {
    constructor(
        @Inject(HYDRA_DEVELOPER_SERVICE)
        private readonly hydraDeveloper: HydraAdminService,
        
        @Inject(HYDRA_PUBLIC_SERVICE)
        private readonly hydraPublic: HydraAdminService,

        private readonly sessionStore: SessionStoreService,
        private readonly appService: ApplicationsService
    ) {}

    @Get('oauth2/authorize')
    @ApiOperation({ summary: "Generate verifier and code challenge then build the authorization link to hydra" })
    async authorize(
        @Query('client_id') clientId: string,
        @Query('redirect_uri') redirectUri: string,
        @Query('state') developerState: string,
        @Res() res: Response
    ) {
        console.log("AUTHORIZE CALLED");

        await this.appService.validateApp(clientId); 
        const identityType = resolveIdentityType(clientId);
        const hydra = identityType === 'developer' ? this.hydraDeveloper : this.hydraPublic;

        const verifier = generateRandomString(32);
        const challenge = await generateCodeChallenge(verifier);
        const state = generateRandomString(16);
        const sessionId = generateRandomString(24);

        const sessionData: AuthorizeSession = {
            verifier,
            developerClientId: clientId,
            developerRedirectUri: redirectUri,
            developerState,
            hydraState: state,
        };
        const options = { ttlSeconds: 600 };

        await this.sessionStore.set(sessionId, sessionData, options);
        res.cookie('idlink_session', sessionId, { httpOnly: true, secure: process.env.NODE_ENV === 'prod', sameSite: 'lax', maxAge: 600_000 });

        const hydraAuthUrl = hydra.buildAuthorizeUrl({ state, challenge});
        return res.redirect(hydraAuthUrl);
    }

    @Get('developer/oauth2/internal-callback')
    @ApiOperation({ summary: "Generate an idlink code for the client used to get the token" })
    async callbackDeveloper(@Query('code') code: string, @Query('state') state: string, @Req() req: Request, @Res() res: Response) {
        console.log("CALLBACK DEVELOPER CALLED");
        return this.handleCallback(this.hydraDeveloper, code, state, req, res);
    }

    @Get('public/oauth2/internal-callback')
    @ApiOperation({ summary: "Generate an idlink code for the client used to get the token" })
    async callbackPublic(@Query('code') code: string, @Query('state') state: string, @Req() req: Request, @Res() res: Response) {
        console.log("CALLBACK DEVELOPER CALLED");
        return this.handleCallback(this.hydraPublic, code, state, req, res);
    }

    private async handleCallback(hydra: HydraAdminService, hydraCode: string, state: string, req: Request, res: Response) {
        console.log("INTERNAL CALLBACK");

        const sessionId = req.cookies['idlink_session'];
        if (!sessionId) throw new UnauthorizedException('Login session expired. Please try again');

        const session = await this.sessionStore.get<AuthorizeSession>(sessionId);
        if (!session) throw new UnauthorizedException('Cannot find login session or has expired.');

        if (state !== session.hydraState) {
            await this.sessionStore.delete(sessionId);
            res.clearCookie('idlink_session');
            throw new UnauthorizedException('Invalid state parameter.');
        }

        // Exchange the hydra code for the real tokens - With the PKCE
        const hydraTokens = await hydra.exchangeCode({
            code: hydraCode,
            codeVerifier: session.verifier,
        });

        // Generate new code for the user
        const idlinkCode = generateRandomString(32);
        const codeSession: CodeSession = {
            hydraTokens,
            developerClientId: session.developerClientId
        };
        await this.sessionStore.set(`code:${idlinkCode}`, codeSession, { ttlSeconds: 60 });
        await this.sessionStore.delete(sessionId);
        res.clearCookie('idlink_session');

        const redirectUrl = new URL(session.developerRedirectUri);
        redirectUrl.searchParams.set('code', idlinkCode);
        redirectUrl.searchParams.set('state', session.developerState);

        return res.redirect(redirectUrl.toString());
    }
    

    @Post('oauth2/token')
    @ApiOperation({ summary: 'Exchange the ory hydra code for the tokens' })
    async token(@Body() dto: TokenDto) {
        console.log("OAUTH2 TOKEN CALLED");
        console.log("DTO: "+JSON.stringify(dto));
        await this.appService.validateAppCredentials(dto.clientId, dto.clientSecret);

        const stored = await this.sessionStore.get<CodeSession>(`code:${dto.code}`);
        console.log("STORED: "+JSON.stringify(stored));

        if (!stored || stored.developerClientId !== dto.clientId) {
            throw new UnauthorizedException('Invalid code or has expired.');
        }
        
        console.log('avant return finale');
        await this.sessionStore.delete(`code:${dto.code}`);

        return {
            accessToken: stored.hydraTokens.access_token,
            refreshToken: stored.hydraTokens.refresh_token,
            idToken: stored.hydraTokens.id_token,
            tokenType: 'Bearer',
            expiresIn: 3600,
        };
    }
}
