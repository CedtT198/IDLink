import { useEffect } from "react";
import LoadingScreen from "../ui/LoadingScreen";
import { useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";
import { ErrorPage } from "@/pages/ErrorPage";

export function GetAuthorization() {
    const [searchParams] = useSearchParams();
    const error = searchParams.get('error');
    
    if (error) {
        return (
            <ErrorPage
                code="500"
                title="Internal Server Error"
                message={error}
            />
        );
    }
    else {
        const state = "state";

        const authorizeUrl = `${import.meta.env.VITE_API_URL}/oauth2/authorize?${new URLSearchParams({
            client_id: import.meta.env.VITE_CLIENT_ID,
            redirect_uri: `${import.meta.env.VITE_FRONT_URL}/login-callback`,
            state: state,
        }).toString()}`;

        const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
        useEffect(() => {
            if (isAuthenticated) return;
            window.location.href = authorizeUrl;
        }, []);
    }

    return <LoadingScreen />
}