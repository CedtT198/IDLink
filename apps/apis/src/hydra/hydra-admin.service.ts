import { BadRequestException, GoneException, HttpException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Configuration, OAuth2Api } from '@ory/client';
import axios, { AxiosError } from 'axios';

export type IdentityType = 'user' | 'developer';

export interface LoginContext {
    identityType: IdentityType;
    idTenant?: string
}

interface HydraTokens {
    access_token: string;
    refresh_token?: string;
    id_token: string;
    expires_in: number;
    token_type: string;
}

interface HydraLoginRequest {
    challenge: string;
    skip: boolean; // true si l'utilisateur a déjà une session valide chez Hydra
    subject: string; // id_user si skip=true
    context?: LoginContext; 
    client: { client_id: string; client_name?: string };
}

interface HydraLogoutRequest {
    challenge: string;
    subject?: string;
    sid?: string;
    client?: {
        client_id: string;
        client_name?: string;
    };
    rp_initiated?: boolean;
    post_logout_redirect_uri?: string;
}

interface HydraConsentRequest {
    challenge: string;
    skip: boolean;
    subject: string;
    context?: LoginContext;
    requested_scope: string[];
    client: { client_id: string; client_name?: string };
}

interface HydraRedirect {
    redirect_to: string;
}


interface HydraIntrospectionExt {
    identityType?: 'user' | 'developer';
    idTenant?: string;
    roles?: string[];
}

export interface HydraIntrospection {
    ext?: HydraIntrospectionExt;
    active: boolean;
    sub?: string;
    scope?: string;
    client_id?: string;
    exp?: number;
}



export interface HydraInstanceConfig {
    adminUrl: string;
    publicUrl: string;
    clientId: string;
    clientSecret: string;
    redirectUri: string;
}

export const HYDRA_DEVELOPER_CONFIG: HydraInstanceConfig = {
    adminUrl: process.env.HYDRA_DEVELOPER_ADMIN_URL!,
    publicUrl: process.env.HYDRA_DEVELOPER_PUBLIC_URL!,
    clientId: process.env.HYDRA_DEVELOPER_CLIENT_ID!,
    clientSecret: process.env.HYDRA_DEVELOPER_CLIENT_SECRET!,
    redirectUri: process.env.HYDRA_DEVELOPER_REDIRECT_URI!,
};

export const HYDRA_PUBLIC_CONFIG: HydraInstanceConfig = {
    adminUrl: process.env.HYDRA_PUBLIC_ADMIN_URL!,
    publicUrl: process.env.HYDRA_PUBLIC_PUBLIC_URL!,
    clientId: process.env.HYDRA_PUBLIC_CLIENT_ID!,
    clientSecret: process.env.HYDRA_PUBLIC_CLIENT_SECRET!,
    redirectUri: process.env.HYDRA_PUBLIC_REDIRECT_URI!,
};


@Injectable()
export class HydraAdminService {
    private oauth2Api: OAuth2Api;
    
    constructor(private readonly hydraConfig: HydraInstanceConfig) {
        this.oauth2Api = new OAuth2Api(
            new Configuration({
                basePath: this.hydraConfig.adminUrl,
            }),
        );
    }


    async getLogoutRequest(challenge: string): Promise<HydraLogoutRequest> {
        return this.request(
            'GET',
            `/admin/oauth2/auth/requests/logout?challenge=${challenge}`,
        );
    }


    async acceptLogoutRequest(challenge: string): Promise<HydraRedirect> {
        return this.request(
            'PUT',
            `/admin/oauth2/auth/requests/logout/accept?challenge=${challenge}`,
        );
    }


    async revokeToken({ token, tokenTypeHint }: { token: string; tokenTypeHint?: string }) {
        const params = new URLSearchParams({ token });
        if (tokenTypeHint) {
            params.set('token_type_hint', tokenTypeHint);
        }

        await axios.post(
            `${this.hydraConfig.publicUrl}/oauth2/revoke`,
            params.toString(),
            {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                auth: {username: this.hydraConfig.clientId!, password: this.hydraConfig.clientSecret!,},
            }
        );
    }


    async refreshToken(refreshToken: string): Promise<HydraTokens> {
        const params = new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: refreshToken
        });
    
        try {
            const { data } = await axios.post<HydraTokens>(
                `${this.hydraConfig.publicUrl}/oauth2/token`,
                params,
                {
                    auth: {username: this.hydraConfig.clientId!, password: this.hydraConfig.clientSecret!},
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                },
            );
            return data;
        } catch (err) {
            console.log(err);
            throw new UnauthorizedException('Refresh token invalid or expired.');
        }
    }

    
    async exchangeCode({ code, codeVerifier }): Promise<HydraTokens> {
        console.log("EXCHANGE CODE CALLED");
        const params = new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            redirect_uri: this.hydraConfig.redirectUri!,
            code_verifier: codeVerifier
        });

        try {
            const response = await axios.post<HydraTokens>(
                `${this.hydraConfig.publicUrl}/oauth2/token`,
                params,
                {
                    auth: { username: this.hydraConfig.clientId!, password: this.hydraConfig.clientSecret! },
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                },
            );
            return response.data;
        } catch (err) {
            console.log(err);
            throw new BadRequestException("Error during the exchange of the hydra code.");
        }
    }


    buildAuthorizeUrl({ state, challenge }): string {
        console.log("BUILD AUTHORIZE CALLED");
        const params = new URLSearchParams({
            client_id: this.hydraConfig.clientId!,
            redirect_uri: this.hydraConfig.redirectUri!,
            response_type: 'code',
            scope: 'openid offline',
            state,
            code_challenge: challenge,
            code_challenge_method: 'S256'
        });

        return `${this.hydraConfig.publicUrl}/oauth2/auth?${params}`;
    }
    // buildAuthorizeUrl({ state, challenge }): string {
    //     console.log("BUILD AUTHORIZE CALLED");
    //     const params = new URLSearchParams({
    //         client_id: this.hydraonfig.clientId!,
    //         redirect_uri: this.hydraConfig.redirectUri!,
    //         response_type: 'code',
    //         scope: 'openid offline',
    //         state,
    //         code_challenge: challenge,
    //         code_challenge_method: 'S256'
    //     });

    //     return `${this.hydraPublicUrl}/oauth2/auth?${params}`;
    // }


    async createOAuthClient(params: {
        clientId?: string;
        clientName: string;
        redirectUris: string[];
        grantTypes?: string[];
        responseTypes?: string[];
        scope?: string;
    }) {
        const { data } = await this.oauth2Api.createOAuth2Client({
            oAuth2Client: {
                client_id: params.clientId,
                client_name: params.clientName,
                redirect_uris: params.redirectUris,
                grant_types: params.grantTypes ?? ['authorization_code', 'refresh_token'],
                response_types: params.responseTypes ?? ['code'],
                scope: params.scope ?? 'openid offline',
                token_endpoint_auth_method: 'client_secret_basic',
            },
        });

        return data;
    }


    async deleteOAuthClient(clientId: string) {
        await this.oauth2Api.deleteOAuth2Client({ id: clientId });
    }


    async getLoginRequest(challenge: string): Promise<HydraLoginRequest> {
        return this.request('GET', `/admin/oauth2/auth/requests/login?challenge=${challenge}`);
    }


    async acceptLoginRequest(challenge: string, subject: string, options?: { rememberFor?: number; context?: LoginContext; }): Promise<HydraRedirect>
    {
        console.log("ACCEPT LOGIN REQUEST CALLED");
        try {
            return await this.request(
                'PUT',
                `/admin/oauth2/auth/requests/login/accept?challenge=${challenge}`,
                { subject, remember: true, remember_for: options?.rememberFor, context: options?.context },
            );
        } catch (error) {
            console.log(error);
            throw new GoneException({
                error: 'login_challenge_expired',
                message: 'Login session expired, please refresh the page and try again.',
            });
        }
    }


    async rejectLoginRequest({challenge, reason}): Promise<HydraRedirect> {
        return this.request(
            'PUT',
            `/admin/oauth2/auth/requests/login/reject?challenge=${challenge}`,
            { error: 'access_denied', error_description: reason },
        );
    }


    async getConsentRequest(challenge: string): Promise<HydraConsentRequest> {
        return this.request('GET', `/admin/oauth2/auth/requests/consent?challenge=${challenge}`);
    }


    async acceptConsentRequest(
        challenge: string,
        grantedScopes: string[],
        idTokenClaims: Record<string, unknown> = {},
        accessTokenClaims: Record<string, unknown> = {}
    ): Promise<HydraRedirect> {
        return this.request(
            'PUT',
            `/admin/oauth2/auth/requests/consent/accept?challenge=${challenge}`,
            {
                grant_scope: grantedScopes,
                grant_access_token_audience: [],
                remember: true,
                remember_for: 3600,
                session: {
                    id_token: idTokenClaims,
                    access_token: accessTokenClaims
                },
            },
        );
    }


    async introspectToken(token: string): Promise<HydraIntrospection> {
        const params = new URLSearchParams({ token });
        return this.request('POST', '/admin/oauth2/introspect', params, true);
    }

    async request<T>(method: string, path: string, body?: unknown, isFormEncoded = false,): Promise<T> {
        const res = await fetch(`${this.hydraConfig.adminUrl}${path}`, {
        method,
        headers: isFormEncoded
            ? { 'Content-Type': 'application/x-www-form-urlencoded' }
            : { 'Content-Type': 'application/json' },
        body: body
            ? isFormEncoded
            ? (body as URLSearchParams)
            : JSON.stringify(body)
            : undefined,

        });

        if (!res.ok) {
            const errorBody = await res.text();
            throw new HttpException(`Error Hydra Admin API: ${errorBody}`, res.status);
        }
        return res.json() as Promise<T>;
    }
}