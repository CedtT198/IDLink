import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { axiosError } from "@/api/axios-instance";
import type { UpdateTenantDto } from "@/api/generated/models";
import {
  getTenantsControllerFindByIdQueryKey,
  useTenantsControllerFindById,
  useTenantsControllerUpdate,
} from "@/api/generated/tenants/tenants";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";

export function useTenantSettingsForm(idTenant?: string) {
    const { data: tenant, isLoading: loadTenant, error: errTenant } = useTenantsControllerFindById(idTenant ?? "", { query: { enabled: !!idTenant } });
    useErrorToast(errTenant);

    const [updating, setUpdating] = useState(false);
    const onUpdate = () => setUpdating((u) => !u);

    const { register, handleSubmit, reset } = useForm<UpdateTenantDto>();

    useEffect(() => {
        if (tenant) {
            reset({
                friendlyName: tenant.friendlyName,
                logo: tenant.logo ?? "",
                idEnvironment: tenant.idEnvironment,
            });
        }
    }, [tenant, reset]);

    const queryClient = useQueryClient();
    const { setSuccess, setError } = useToast();
    const { mutate, isPending } = useTenantsControllerUpdate({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                queryKey: getTenantsControllerFindByIdQueryKey(idTenant ?? ""),
                });
                setSuccess("Tenant updated successfuly");
                setUpdating(false);
            },
            onError: (err) => setError(axiosError(err)),
        },
    });

    const submit = (data: UpdateTenantDto) => mutate({ id: idTenant!, data });

    return { tenant, loadTenant, errTenant, updating, onUpdate, register, handleSubmit, submit, isPending };
}