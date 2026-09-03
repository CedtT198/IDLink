import { create } from "zustand";

interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    accessToken: string | null;
    setAuthenticated: (access_token: string) => void;
    logout: () => void;
    setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    isLoading: true,
    accessToken: null,
    setAuthenticated: (accessToken: string) => set({ isAuthenticated: true, accessToken, isLoading: false }),
    logout: () => set({ isAuthenticated: false, accessToken: null, isLoading: false }),
    setLoading: (loading: boolean) => set({ isLoading: loading }),
}));