import { useAuthStore } from '@/store/auth-store';
import { useEffect, useRef, type ReactNode } from 'react';
import LoadingScreen from '../ui/loading/LoadingScreen';
import { AXIOS_INSTANCE } from '@/api/axios-instance';

// those paths are handling the auth system themselves so no need to call the refresh token
const PUBLIC_AUTH_PATHS = ['/login', '/auth', '/login-callback', '/register', '/forgot-password', '/reset-password'];

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const isLoading = useAuthStore((s) => s.isLoading);
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        const isPublicAuthRoute = PUBLIC_AUTH_PATHS.includes(window.location.pathname);

        if (isPublicAuthRoute) {
            useAuthStore.getState().setLoading(false);
            return;
        }
        
        AXIOS_INSTANCE.post('/developer/auth/token/refresh', {}, { withCredentials: true })
            .then(async ({ data }) => {
                useAuthStore.getState().setAuthenticated(data.accessToken);
                const { data: user } = await AXIOS_INSTANCE.get('/users/me');

                console.log('user from auth provider: ', user);
                useAuthStore.getState().setUser(user);
            })
            .catch(() => useAuthStore.getState().logout())
            .finally(() => useAuthStore.getState().setLoading(false));
    }, []);

    if (isLoading) return <LoadingScreen/>;
    return <>{children}</>;
}