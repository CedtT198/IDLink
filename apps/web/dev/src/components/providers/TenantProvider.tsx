import { useEffect, type ReactNode } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useTenantStore } from '@/store/tenant-store';
import LoadingScreen from '../ui/loading/LoadingScreen';
import { useTenantsControllerGetCurrentTenant } from '@/api/generated';

interface TenantProviderProps {
  children: ReactNode;
}

export function TenantProvider({ children }: TenantProviderProps) {
    const currentUser = useAuthStore((s) => s.user);

    const { data: tenant, isLoading, isFetched } = useTenantsControllerGetCurrentTenant(
        currentUser?.id as string,
        {
            query: {
                enabled: !!currentUser?.id,
            },
        }
    );

    useEffect(() => {
        if (isFetched) {
            console.log(tenant);
            useTenantStore.getState().setCurrentTenant(tenant ?? null);
            useTenantStore.getState().setLoading(false);
        }
    }, [isFetched, tenant]);

    if (currentUser?.id && isLoading) return <LoadingScreen />;
    return <>{children}</>;
}