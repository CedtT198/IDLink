import { useLayoutEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { axiosError } from "@/api/axios-instance";
import {
    getLoginDesignControllerFindByTenantQueryKey,
    useLoginDesignControllerFindByTenant,
    useLoginDesignControllerUpsert,
} from "@/api/generated";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { useTenantStore } from "@/store/tenant-store";
import { isThemeDirty, useBrandingStore } from "./login-design.store";
import type { BrandingTheme } from "./branding-theme.model";
import { toTheme, toUpsertDto } from "./login-design-mapper";

/**
 * Charge le login design du tenant courant (GET /login-design/:idTenant)
 * et le place dans le store de branding (`saved`).
 * - Aucun design en base => thème par défaut.
 * - Un brouillon en cours de modification n'est jamais écrasé par un rechargement.
 */
export function useLoginDesign() {
    const idTenant = useTenantStore((s) => s.tenant?.idTenant);

    const { data, isLoading, isError, error, refetch } = useLoginDesignControllerFindByTenant(idTenant ?? "", {
        query: { enabled: !!idTenant },
    });
    useErrorToast(error);

    useLayoutEffect(() => {
        if (!data) return;
        const theme = toTheme(data);
        const { saved, draft } = useBrandingStore.getState();
        const draftIsClean = !isThemeDirty(saved, draft);
        useBrandingStore.setState(draftIsClean ? { saved: theme, draft: theme } : { saved: theme });
    }, [data]);

    return { isLoading, isError, refetch };
}

export function useSaveLoginDesign() {
    const queryClient = useQueryClient();
    const { setError } = useToast();
    const idTenant = useTenantStore((s) => s.tenant?.idTenant);

    const { mutate, isPending } = useLoginDesignControllerUpsert({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: getLoginDesignControllerFindByTenantQueryKey(idTenant ?? ""),
                });
            },
            onError: (err) => setError(axiosError(err)),
        },
    });

    const save = (theme: BrandingTheme, onSuccess?: () => void) => {
        console.log("Saving login design for tenant: ", idTenant, theme);
        if (!idTenant) return;
        mutate({ id: idTenant, data: toUpsertDto(theme) }, { onSuccess });
    };

    return { save, isSaving: isPending };
}
