import { create } from "zustand";

interface BaseUser {
    id: string;
    email: string;
    emailVerified: boolean;
    phoneNumber: string | null,
    name: string | null;
    firstName: string | null;
    avatarUrl: string | null;
    latestLog: string;
    creationDate: string;
    updateDate: string;
}

export interface UserIdentity extends BaseUser {
    type: 'user';
    roles: string[];
}

export interface DeveloperIdentity extends BaseUser {
    type: 'developer';
}

export type User = UserIdentity | DeveloperIdentity;

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    accessToken: string | null;
    setUser: (user: User) => void;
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