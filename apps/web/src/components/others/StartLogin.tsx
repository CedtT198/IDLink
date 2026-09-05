import { useEffect } from "react";
import LoadingScreen from "../ui/LoadingScreen";
import { useSearchParams } from "react-router-dom";
import { useToast } from "../providers/ToastProvider";

export function StartLogin() {
    const [searchParams] = useSearchParams();
    const error = searchParams.get('error');
    const { setError } = useToast();
    
    const state = "state";

    const authorizeUrl = `${import.meta.env.VITE_API_URL}/oauth2/authorize?${new URLSearchParams({
        client_id: import.meta.env.VITE_CLIENT_ID,
        redirect_uri: `${import.meta.env.VITE_FRONT_URL}/login-callback`,
        state: state,
    }).toString()}`;

    useEffect(() => {
        if (error) return;
        window.location.href = authorizeUrl;
    }, []);
    
    if (error) {
        return( 
        <>
            {setError(`Error connecting: ${error}`)}
        </>
    )}

    return <LoadingScreen />
}