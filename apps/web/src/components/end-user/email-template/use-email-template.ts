import { useLayoutEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { axiosError } from "@/api/axios-instance";
import {
    getEmailTemplateControllerFindByTenantQueryKey,
    useEmailTemplateControllerFindByTenant,
    useEmailTemplateControllerUpsert,
} from "@/api/generated";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { useTenantStore } from "@/store/tenant-store";
import { isEmailTemplateDirty, useEmailTemplateStore } from "./email-template.store";
import type { EmailTemplate } from "./email-template.model";
import { toEmailTemplate, toUpsertEmailTemplateDto } from "./email-template-mapper";

/**
 * Charge le template d'email du tenant courant (GET /email-template/:idTenant)
 * et le place dans le store (`saved`).
 * - Aucun template en base => template par défaut.
 * - Un brouillon en cours de modification n'est jamais écrasé par un rechargement.
 */
export function useEmailTemplate() {
    const idTenant = useTenantStore((s) => s.tenant?.idTenant);

    const { data, isLoading, isError, error, refetch } = useEmailTemplateControllerFindByTenant(idTenant ?? "", {
        query: { enabled: !!idTenant },
    });
    useErrorToast(error);

    // useLayoutEffect : le store est à jour avant le premier affichage, pas de flash du template par défaut
    useLayoutEffect(() => {
        if (!data) return;
        const template = toEmailTemplate(data);
        const { saved, draft } = useEmailTemplateStore.getState();
        const draftIsClean = !isEmailTemplateDirty(saved, draft);
        useEmailTemplateStore.setState(draftIsClean ? { saved: template, draft: template } : { saved: template });
    }, [data]);

    return { isLoading, isError, refetch };
}

/** Enregistre un template en base (POST /email-template/:idTenant, upsert). */
export function useSaveEmailTemplate() {
    const queryClient = useQueryClient();
    const { setError } = useToast();
    const idTenant = useTenantStore((s) => s.tenant?.idTenant);

    const { mutate, isPending } = useEmailTemplateControllerUpsert({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: getEmailTemplateControllerFindByTenantQueryKey(idTenant ?? ""),
                });
            },
            onError: (err) => setError(axiosError(err)),
        },
    });

    const save = (template: EmailTemplate, onSuccess?: () => void) => {
        if (!idTenant) return;
        mutate({ id: idTenant, data: toUpsertEmailTemplateDto(template) }, { onSuccess });
    };

    return { save, isSaving: isPending };
}
