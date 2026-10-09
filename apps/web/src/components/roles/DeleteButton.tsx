import DeleteModalLike from "../ui/buttons/delete/DeleteModalLike";
import { useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";
import { getRolesControllerFindAllRolesInTenantQueryKey, useRolesControllerDelete } from "@/api/generated";
import { useQueryClient } from "@tanstack/react-query";
import { useTenantStore } from "@/store/tenant-store";

export default function DeleteButton({ idApp, idRole, name = '' }: { idApp: string, idRole: string; name?: string }) {
    const { setSuccess, setError } = useToast();
    
    const currentTenant = useTenantStore((s) => s.tenant)!;

    const queryClient = useQueryClient();
    const { mutate, isPending } = useRolesControllerDelete({
        mutation: {
            onSuccess: async () => {
                setSuccess("Role deleted successfuly");
                await queryClient.invalidateQueries({
                    queryKey: getRolesControllerFindAllRolesInTenantQueryKey(currentTenant.idTenant),
                });
            },
            onError: (err: any) => {
                const e = axiosError(err);
                setError(e);
            }
        },
    });

    console.log(idApp + " " + idRole + " " + name);

    return(
        <DeleteModalLike
            modalId={`deleteRoleModal${idRole}`}
            textButton="Delete"
            subject="role"
            name={name}
            isPending={isPending}
            onConfirm={() => mutate({ idApplication: idApp, idRole: idRole })}
        />
    )
}