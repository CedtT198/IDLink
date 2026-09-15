import DeleteModalLike from "../ui/buttons/delete/DeleteModalLike";
import { useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";
import { useTenantsControllerDelete } from "@/api/generated";
import { useNavigate } from "react-router-dom";

export default function DeleteButton({ id, name = '' }: { id: string; name?: string }) {
    const { setSuccess, setError } = useToast();
    const navigate = useNavigate();
    const { mutate, isPending } = useTenantsControllerDelete({
        mutation: {
            onSuccess: () => {
                setSuccess("Tenant deleted successfuly");
                navigate('/dashboard/tenants');
                // window.location.reload();
            },
            onError: (err) => {
                const e = axiosError(err);
                setError(e);
            }
        },
    });

    return(
        <DeleteModalLike
            modalId="deleteTenantModal"
            textButton="Delete"
            subject="tenant"
            name={name}
            isPending={isPending}
            onConfirm={() => mutate({ id })}
        />
    )
}