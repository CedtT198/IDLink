import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";
import { ErrorPage } from "@/pages/ErrorPage";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { generateRandomString, generateCodeChallenge } from "@/utils/pkce";

export function GetAuthorization() {
    const [searchParams] = useSearchParams();
    const error = searchParams.get('error');
    const clientId = searchParams.get('client_id');
    const redirectUri = searchParams.get('redirect_uri');

    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return;
        if (!clientId || !redirectUri || error) return;
        if (isAuthenticated) return;
        hasRun.current = true;

        (async () => {
            const verifier = generateRandomString(32);
            const challenge = await generateCodeChallenge(verifier);
            sessionStorage.setItem('pkce_verifier', verifier);

            const state = generateRandomString(16);

            const authorizeUrl = `${import.meta.env.VITE_API_URL}/oauth2/authorize?${new URLSearchParams({
                client_id: clientId,
                redirect_uri: redirectUri,
                state,
                code_challenge: challenge,
                code_challenge_method: 'S256',
            }).toString()}`;

            window.location.href = authorizeUrl;
        })();
    }, [clientId, redirectUri, error, isAuthenticated]);

    if (!clientId || !redirectUri) {
        return (
            <ErrorPage
                code="404"
                title="Ressource not found"
                message="Missing required query parameters: client_id or redirect_uri"
            />
        );
    }
    if (error) {
        return <ErrorPage code="500" title="Internal Server Error" message={error} />;
    }

    return <LoadingScreen />;
}