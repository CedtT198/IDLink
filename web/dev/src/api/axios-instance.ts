import { useAuthStore } from '@/store/auth-store';
import { useTenantStore } from '@/store/tenant-store';
import axios, { AxiosError, type AxiosRequestConfig } from 'axios';

export function axiosError(err: unknown) {
    const axiosErr = err as AxiosError<{ message: string; error: string; statusCode: number }>;
    const message = axiosErr.response?.data?.message ?? 'An error occured, try again.';
    console.log(message);
    return message;
}

export const AXIOS_INSTANCE = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
    withCredentials: true
});

AXIOS_INSTANCE.interceptors.request.use((config) => {
    const tenant = useTenantStore.getState().tenant;
    if (tenant?.idTenant) {
        config.headers['x-tenant-id'] = tenant.idTenant;
    }
    
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

AXIOS_INSTANCE.interceptors.response.use(
    (response) => response,
    async (error) => {
        const url = error.config?.url ?? '';
        const isRefreshCall = error.config?.url?.includes('/developer/auth/token/refresh');
        const isAuthEntryPoint = url.includes('/login') || url.includes('/register') || url.includes('/auth');

        if (error.response?.status === 401 && !error.config._retry && !isRefreshCall && !isAuthEntryPoint) {
            error.config._retry = true;
            try {
                // alert('calling refresh token');
                const { data } = await AXIOS_INSTANCE.post(
                    '/developer/auth/token/refresh',
                    {},
                    // { withCredentials: true, _retry: true }
                    { withCredentials: true }
                );
                // alert('done');
                useAuthStore.getState().setAuthenticated(data.accessToken);
                // alert('set access token');
                error.config.headers.Authorization = `Bearer ${data.accessToken}`;
                return AXIOS_INSTANCE(error.config);
            }
            catch {
                // alert('Disconnected');
                useAuthStore.getState().logout();
            }
        }
        return Promise.reject(error);
    }
);

export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
    return AXIOS_INSTANCE(config).then((response) => response.data);
};