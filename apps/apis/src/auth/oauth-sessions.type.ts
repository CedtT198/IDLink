export interface AuthorizeSession {
    verifier: string;
    developerClientId: string;
    developerRedirectUri: string;
    developerState: string;
}

export interface CodeSession {
    hydraTokens: {
        access_token: string;
        refresh_token?: string;
        id_token: string;
        expires_in: number;
        token_type: string;
    };
    developerClientId: string;
}