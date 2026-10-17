import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import LoadingScreen from '../ui/loading/LoadingScreen';
import { useAuthControllerToken } from '@/api/generated/auth/auth';
import { useAuthStore } from '@/store/auth-store';
import { AXIOS_INSTANCE } from '@/api/axios-instance';

interface TokenResponse {
    accessToken: string,
    idToken: string,
    tokenType: string,
    expiresIn: number,
}

export function LoginCallback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const hasRun = useRef(false);
    
    const setAuthenticated = useAuthStore((s) => s.setAuthenticated);
    const { mutate, isPending, isError, error } = useAuthControllerToken({
        mutation: {
            onSuccess: async (data: TokenResponse | any) => {
                // console.log('Token received:', data);
                setAuthenticated(data.accessToken);

                const { data: user } = await AXIOS_INSTANCE.get('/users/me');
                useAuthStore.getState().setUser(user);
                // console.log('User: ', user);

                navigate('/dashboard');
            },
            onError: (err) => {
                console.error('Error trying to get tokens', err);
                navigate(`/login?error=${encodeURIComponent(String(err))}`);
            },
        },
    });

    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        const code = searchParams.get('code') ?? '';
        const codeVerifier = sessionStorage.getItem('pkce_verifier');
        sessionStorage.removeItem('pkce_verifier');

        if (!code) {
            navigate('/login?error=Missing code');
            return;
        }
        if (!codeVerifier) {
            navigate('/login?error=missing_pkce_verifier');
            return;
        }
        
        mutate({
            params: {
                // clientId: import.meta.env.VITE_CLIENT_ID,
                code: code,
                code_verifier: codeVerifier,
            },
        });
    }, [searchParams]);

    if (isError) {
        return (
            <>
                <div>Error: {String(error)}</div>
                <Link to="/login">
                    <span>Comeback to login page</span>
                </Link>
            </>
        )
    }

    if (isPending) return <LoadingScreen />;
    return <LoadingScreen />;
};
