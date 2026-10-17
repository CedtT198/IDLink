import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AXIOS_INSTANCE } from '@/api/axios-instance';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { useAuthControllerToken } from '@/api/generated/authentication/authentication';
import { useAuthStore } from '@/store/auth-store';

// interface TokenResponse {
//     accessToken: string,
//     idToken: string,
//     tokenType: string,
//     expiresIn: number,
// }

export function Callback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const hasRun = useRef(false);
    
    const setAuthenticated = useAuthStore((s) => s.setAuthenticated);
    const { mutate, isPending, isError, error } = useAuthControllerToken({
        mutation: {
            onSuccess: async (data: { accessToken: string, idToken: string, tokenType: string, expiresIn: number } | any) => {          
                setAuthenticated(data.accessToken);
                      
                const { data: user } = await AXIOS_INSTANCE.get('/users/me');
                console.log('Data: ', data);
                console.log('User: ', user);

                // REDIRIGENA ANY AMIN'NY FRONT ANY MIARAKA AMIN'NY TOKEN SISA
                // navigate('/dashboard');
            },
            onError: (err: any) => {
                console.error('Error trying to get tokens', err);
                navigate('/login?error=token_exchange_failed');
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
            navigate('/login?error=missing_code');
            return;
        }
        if (!codeVerifier) {
            navigate('/login?error=missing_pkce_verifier');
            return;
        }

        mutate({
            params: {
                // clientId: import.meta.env.VITE_HYDRA_PUBLIC_CLIENT_ID,
                code: code,
                code_verifier: codeVerifier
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
