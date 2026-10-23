export interface AuthorizeSession {
    verifier: string;
    clientId: string;
    redirectUri: string;
    state: string;
    hydraState: string;
    codeChallenge: string | undefined;
}

export interface CodeSession {
    hydraTokens: {
        access_token: string;
        refresh_token?: string;
        id_token: string;
        expires_in: number;
        token_type: string;
    };
    clientId: string;
    codeChallenge: string | undefined;
}