import { create } from "zustand";

export interface Developer {
    id: string;
    email: string | null;
    emailVerified: boolean;
    phoneNumber: string | null,
    name: string | null;
    firstName: string | null;
    avatarUrl: string | null;
    latestLog: string;
    creationDate: string;
    updateDate: string;
}

interface AuthState {
    user: Developer | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    accessToken: string | null;
    setUser: (user: Developer) => void;
    setAuthenticated: (accessToken: string) => void;
    logout: () => void;
    setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    isLoading: true,
    accessToken: null,
    user: null,
    setAuthenticated: (accessToken: string) => set({ isAuthenticated: true, accessToken}),
    // setAuthenticated: (accessToken: string) => set({ isAuthenticated: true, accessToken, isLoading: false }),
    logout: () => set({ isAuthenticated: false, accessToken: null, isLoading: false }),
    setLoading: (loading: boolean) => set({ isLoading: loading }),
    setUser: (user) =>set({ user }),
}));