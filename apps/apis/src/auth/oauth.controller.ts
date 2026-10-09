import { BadRequestException, Body, Controller, Get, Inject, Post, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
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
import { RateLimit } from "../utils/security/rate-limit";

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
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: "Generate verifier and code challenge then build the authorization link to hydra" })
    async authorize(
        @Query('client_id') clientId: string,
        @Query('redirect_uri') redirectUri: string,
        @Query('state') clientState: string,
        @Query('code_challenge') codeChallenge: string | undefined,
        @Query('code_challenge_method') codeChallengeMethod: string | undefined,
        @Res() res: Response
    ) {
        console.log("AUTHORIZE CALLED");
        
        if (typeof clientId !== 'string' || !clientId || clientId.length > 128) {
            throw new BadRequestException('Invalid client_id.');
        }
        if (typeof redirectUri !== 'string' || !redirectUri || redirectUri.length > 2048) {
            throw new BadRequestException('Invalid redirect_uri.');
        }
        if (clientState !== undefined && (typeof clientState !== 'string' || clientState.length > 512)) {
            throw new BadRequestException('Invalid state.');
        }
        if (codeChallenge !== undefined && (typeof codeChallenge !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(codeChallenge))) {
            throw new BadRequestException('Invalid code_challenge.');
        }
        if (codeChallengeMethod !== undefined && codeChallengeMethod !== 'S256') {
            throw new BadRequestException('Only code_challenge_method=S256 is supported.');
        }

        const app = await this.appService.validateApp(clientId); 
        if (!app.redirectUris.includes(redirectUri)) {
            throw new BadRequestException('redirect_uri is not registered for this application.');
        } 
        const identityType = resolveIdentityType(clientId);
        
        if (identityType === 'user' && !codeChallenge) {
            throw new BadRequestException('code_challenge is required for public clients.');
        }
        
        const hydra = identityType === 'developer' ? this.hydraDeveloper : this.hydraPublic;
        const verifier = generateRandomString(32);
        const challenge = await generateCodeChallenge(verifier);
        const state = generateRandomString(16);
        const sessionId = generateRandomString(24);

        const sessionData: AuthorizeSession = {
            verifier,
            clientId,
            redirectUri,
            state: clientState,
            hydraState: state,
            codeChallenge
        };
        const options = { ttlSeconds: 600 };

        await this.sessionStore.set(sessionId, sessionData, options);
        res.cookie('idlink_session', sessionId, { httpOnly: true, secure: process.env.NODE_ENV === 'prod', sameSite: 'lax', maxAge: 600_000 });

        const hydraAuthUrl = hydra.buildAuthorizeUrl({ state, challenge});
        return res.redirect(hydraAuthUrl);
    }

    @Get('developer/oauth2/internal-callback')
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: "Generate an idlink code for the client used to get the token" })
    async callbackDeveloper(@Query('code') code: string, @Query('state') state: string, @Req() req: Request, @Res() res: Response) {
        console.log("CALLBACK DEVELOPER CALLED");
        return this.handleCallback(this.hydraDeveloper, code, state, req, res);
    }

    @Get('public/oauth2/internal-callback')
    @RateLimit('OAUTH_FLOW')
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
        
        const app = await this.appService.findByClientId(session.clientId);
        // console.log('SESSION '+JSON.stringify({session}));
        // console.log('APPLICATION'+JSON.stringify({app}));
        if (app.redirectUris.indexOf(session.redirectUri) === -1) {
            await this.sessionStore.delete(sessionId);
            res.clearCookie('idlink_session');
            throw new UnauthorizedException('Invalid redirect_uri.');
        }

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
            clientId: session.clientId,
            codeChallenge: session.codeChallenge,
        };
        await this.sessionStore.set(`code:${idlinkCode}`, codeSession, { ttlSeconds: 60 });
        await this.sessionStore.delete(sessionId);
        res.clearCookie('idlink_session');

        const redirectUrl = new URL(session.redirectUri);
        redirectUrl.searchParams.set('code', idlinkCode);
        redirectUrl.searchParams.set('state', session.state);

        return res.redirect(redirectUrl.toString());
    }
}
