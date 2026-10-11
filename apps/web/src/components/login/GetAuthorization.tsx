import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import LoadingScreen from "../ui/loading/LoadingScreen";
import { useAuthStore } from "@/store/auth-store";
import { ErrorPage } from "@/pages/ErrorPage";
import { generateCodeChallenge, generateRandomString } from "@/util/pkce";

export function GetAuthorization() {
    const [searchParams] = useSearchParams();
    const error = searchParams.get('error');

    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const navigate = useNavigate();
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return;
        if (error) return;
        if (isAuthenticated) {
            navigate('/dashboard');
            return;
        }
        hasRun.current = true;

        (async () => {
            const verifier = generateRandomString(32);
            const challenge = await generateCodeChallenge(verifier);
            sessionStorage.setItem('pkce_verifier', verifier);

            const state = generateRandomString(16);

            const authorizeUrl = `${import.meta.env.VITE_API_URL}/oauth2/authorize?${new URLSearchParams({
                client_id: import.meta.env.VITE_CLIENT_ID,
                redirect_uri: `${import.meta.env.VITE_FRONT_URL}/login-callback`,
                state,
                code_challenge: challenge,
                code_challenge_method: 'S256',
            }).toString()}`;

            window.location.href = authorizeUrl;
        })();
    }, [error, isAuthenticated, navigate]);

    if (error) {
        return <ErrorPage code="500" title="Internal Server Error" message={error} />;
    }

    return <LoadingScreen />;
}