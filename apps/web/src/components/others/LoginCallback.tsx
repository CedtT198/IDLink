import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import LoadingScreen from '../ui/LoadingScreen';
import { useAuthControllerToken } from '@/api/generated/auth/auth';
import { useAuthStore } from '@/store/auth-store';
import { AXIOS_INSTANCE } from '@/api/axios-instance';

export function LoginCallback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const hasRun = useRef(false);
    
    const setAuthenticated = useAuthStore((s) => s.setAuthenticated);
    const { mutate, isPending, isError, error } = useAuthControllerToken({
        mutation: {
            onSuccess: async (data) => {
                // console.log('Token received:', data);
                setAuthenticated(data.access_token);
                const { data: user } = await AXIOS_INSTANCE.get('/users/me');
                // console.log('User: ', user);
                useAuthStore.getState().setUser(user);
                
                navigate('/dashboard');
            },
            onError: (err) => {
                console.error('Error trying to get tokens', err);
                navigate('/login?error=token_exchange_failed');
            },
        },
    });

    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        const code = searchParams.get('code') ?? '';

        if (!code) {
            navigate('/login?error=missing_code');
            return;
        }

        mutate({
            params: {
                clientId: import.meta.env.VITE_CLIENT_ID,
                code: code,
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
