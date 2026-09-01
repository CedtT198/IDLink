import { Body, Controller, Get, Post, Query, Req, Res, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from 'express';
import { ApiOperation } from "@nestjs/swagger";
import { HydraAdminService } from "../hydra/hydra-admin.service";
import { generateCodeChallenge, generateRandomString } from "../utils/PKCE";
import { SessionStoreService } from "./redis/session-store.service";
import { ApplicationsService } from "../applications/applications.service";
import { AuthorizeSession, CodeSession } from "./oauth-sessions.type";

@Controller('oauth2')
export class OauthController {
    constructor(
        private readonly sessionStore: SessionStoreService,
        private readonly hydraAdminService: HydraAdminService,
        private readonly appService: ApplicationsService,
    ) {}

    @Get('authorize')
    @ApiOperation({ summary: "Endpoint for developers asking " })
    async authorize(@Query('client_id') clientId: string, @Query('redirect_uri') redirectUri: string, @Query('state') developerState: string, @Res() res: Response) {
        await this.appService.validateApp(clientId);

        const verifier = generateRandomString(32);
        const challenge = await generateCodeChallenge(verifier);
        const state = generateRandomString(16);
        const sessionId = generateRandomString(24);

        const sessionData: AuthorizeSession = {
            verifier,
            developerClientId: clientId,
            developerRedirectUri: redirectUri,
            developerState,
        };
        const options = { ttlSeconds: 600 };

        await this.sessionStore.set(sessionId, sessionData, options);
        
        res.cookie('idlink_session', sessionId, { httpOnly: true, secure: true, maxAge: 600_000 });

        const hydraAuthUrl = this.hydraAdminService.buildAuthorizeUrl({ state, challenge});
        return res.redirect(hydraAuthUrl);
    }

    @Get('internal-callback')
    async internalCallback(@Query('code') hydraCode: string, @Req() req: Request, @Res() res: Response) {
        const sessionId = req.cookies['idlink_session'];
        if (!sessionId) {
            throw new UnauthorizedException('Login session expired.');
        }

        const session = await this.sessionStore.get<AuthorizeSession>(sessionId);
        if (!session) {
            throw new UnauthorizedException('Session de login introuvable ou expirée');
        }

        // Échange le code Hydra contre de vrais tokens — AVEC le PKCE stocké, en interne
        const hydraTokens = await this.hydraAdminService.exchangeCode({
            code: hydraCode,
            codeVerifier: session.verifier,
        });

        // Génère TON propre code, court et à usage unique — celui qu'on donne au développeur
        const idlinkCode = generateRandomString(32);
        const codeSession: CodeSession = {
            hydraTokens,
            developerClientId: session.developerClientId,
        };

        await this.sessionStore.set(`code:${idlinkCode}`, codeSession, { ttlSeconds: 60 });
        await this.sessionStore.delete(sessionId);
        res.clearCookie('idlink_session');

        const redirectUrl = new URL(session.developerRedirectUri);
        redirectUrl.searchParams.set('code', idlinkCode);
        redirectUrl.searchParams.set('state', session.developerState);

        return res.redirect(redirectUrl.toString());
    }
    
    @Post('token')
    @ApiOperation({ summary: 'Exchange the code for the tokens' })
    async token(@Body() dto: {clientId: string; clientSecret: string; code: string}) {
        await this.appService.validateAppCredentials(dto.clientId, dto.clientSecret);

        const stored = await this.sessionStore.get<CodeSession>(`code:${dto.code}`);
        if (!stored || stored.developerClientId !== dto.clientId) {
            throw new UnauthorizedException('Invalid code or has expired.');
        }

        await this.sessionStore.delete(`code:${dto.code}`);

        // Tu peux renvoyer les tokens Hydra tels quels, ou générer TES propres JWTs
        // (recommandé — ça te découple de Hydra et te laisse gérer expiration/rotation toi-même)
        return {
            access_token: stored.hydraTokens.access_token,
            refresh_token: stored.hydraTokens.refresh_token,
            id_token: stored.hydraTokens.id_token,
            token_type: 'Bearer',
            expires_in: 3600,
        };
    }
}