import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { axiosError } from "@/api/axios-instance";
import {
    getApplicationsControllerFindByIdQueryKey,
    useApplicationsControllerFindById,
    useApplicationsControllerUpdate,
} from "@/api/generated";
import type { UpdateApplicationDto } from "@/api/generated/models";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";

export function useApplicationSettingsForm(idApp?: string) {
    // find tenant by ID
    const { data: app, isLoading: loadApp, error: errApp } = useApplicationsControllerFindById(idApp ?? "", { query: { enabled: !!idApp } });
    useErrorToast(errApp);

    const { register, handleSubmit, control, reset } = useForm<UpdateApplicationDto>({
        defaultValues: { redirectUris: app?.redirectUris },
    });


    // enable/disable update application
    const [updating, setUpdating] = useState(false);
    const onUpdate = () => setUpdating((u) => !u);

    // refill redirect urls field
    useEffect(() => {
        if (app) reset({ redirectUris: app.redirectUris ?? [] });
    }, [app, reset]);

    // submit update
    const queryClient = useQueryClient();
    const { setSuccess, setError } = useToast();
    const { mutate, isPending } = useApplicationsControllerUpdate({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: getApplicationsControllerFindByIdQueryKey(idApp ?? ""),
                });
                setSuccess("Application updated successfuly");
                setUpdating(false);
            },
            onError: (err) => setError(axiosError(err)),
        },
    });

    const submit = (data: UpdateApplicationDto) => mutate({ id: idApp!, data });

    return { app, loadApp, errApp, updating, onUpdate, register, handleSubmit, control, submit, isPending };
}