import axios, { type AxiosRequestConfig } from 'axios';

export const AXIOS_INSTANCE = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
    withCredentials: true, // essentiel si cookies httpOnly
});

// Intercepteur pour gérer le refresh token sur 401
AXIOS_INSTANCE.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // logique de refresh token ici
        }
        return Promise.reject(error);
    },
);

export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
    return AXIOS_INSTANCE(config).then((response) => response.data);
};