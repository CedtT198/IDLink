import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Configuration, OAuth2Api } from '@ory/client';

interface HydraLoginRequest {
  challenge: string;
  skip: boolean; // true si l'utilisateur a déjà une session valide chez Hydra
  subject: string; // id_user si skip=true
  client: { client_id: string; client_name?: string };
}

interface HydraConsentRequest {
  challenge: string;
  skip: boolean;
  subject: string;
  requested_scope: string[];
  client: { client_id: string; client_name?: string };
}

interface HydraRedirect {
  redirect_to: string;
}

interface HydraIntrospection {
  active: boolean;
  sub?: string; // id_user
  scope?: string;
  client_id?: string;
  exp?: number;
}

@Injectable()
export class HydraAdminService {
  private oauth2Api: OAuth2Api;
  private readonly adminUrl: string;

  constructor(private readonly config: ConfigService) {
    this.adminUrl = this.config.get<string>('HYDRA_ADMIN_URL')!;
    this.oauth2Api = new OAuth2Api(
      new Configuration({
        basePath: this.adminUrl,
      }),
    );
  }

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

  async acceptLoginRequest(
    challenge: string,
    subject: string,
    rememberFor = 3600,
  ): Promise<HydraRedirect> {
    return this.request(
      'PUT',
      `/admin/oauth2/auth/requests/login/accept?challenge=${challenge}`,
      { subject, remember: true, remember_for: rememberFor },
    );
  }

  async rejectLoginRequest(challenge: string, reason: string): Promise<HydraRedirect> {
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
    sessionClaims: Record<string, unknown> = {},
  ): Promise<HydraRedirect> {
    return this.request(
      'PUT',
      `/admin/oauth2/auth/requests/consent/accept?challenge=${challenge}`,
      {
        grant_scope: grantedScopes,
        grant_access_token_audience: [],
        remember: true,
        remember_for: 3600,
        // Ces claims se retrouveront dans l'id_token / access token JWT
        session: {
          id_token: sessionClaims,
          access_token: sessionClaims,
        },
      },
    );
  }

  async introspectToken(token: string): Promise<HydraIntrospection> {
    const params = new URLSearchParams({ token });
    return this.request('POST', '/admin/oauth2/introspect', params, true);
  }

  private async request<T>(method: string, path: string, body?: unknown, isFormEncoded = false,): Promise<T> {
    const res = await fetch(`${this.adminUrl}${path}`, {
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
