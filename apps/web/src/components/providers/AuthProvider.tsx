import { useAuthStore } from '@/store/auth-store';
import { useEffect, type ReactNode } from 'react';
import LoadingScreen from '../ui/LoadingScreen';
import { AXIOS_INSTANCE } from '@/api/axios-instance';

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const isLoading = useAuthStore((s) => s.isLoading);

    useEffect(() => {
        AXIOS_INSTANCE.post('/auth/token/refresh', {}, { withCredentials: true })
            .then(({ data }) => useAuthStore.getState().setAuthenticated(data.access_token))
            .catch(() => useAuthStore.getState().logout())
            .finally(() => useAuthStore.getState().setLoading(false));
    }, []);

    if (isLoading) return <LoadingScreen/>;
    return <>{children}</>;
}