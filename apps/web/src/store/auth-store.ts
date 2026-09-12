import { create } from "zustand";

export interface User {
    id: string;
    email: string;
    emailVerified: string,
    phoneNumber: string,
    name: string;
    firstName: string;
    avatarUrl: string;
    creationDate: string,
    updateDate: string,
    roles: string[];
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    accessToken: string | null;
    setUser: (user: User) => void;
    setAuthenticated: (access_token: string) => void;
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