import type { Tenant } from "@/api/generated/models";
import { create } from "zustand";

interface TenantState {
    tenant: Tenant | null;
    isLoading: boolean;
    setCurrentTenant: (tenant: Tenant | null) => void;
    setLoading: (loading: boolean) => void;
}

export const useTenantStore = create<TenantState>((set) => ({
    tenant: null,
    isLoading: true,
    setCurrentTenant: (t) => set({ tenant: t }),
    setLoading: (loading) => set({ isLoading: loading }),
}));