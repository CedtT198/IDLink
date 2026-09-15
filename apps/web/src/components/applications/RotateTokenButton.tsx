import DeleteModalLike from "../ui/buttons/delete/DeleteModalLike";
import { useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";
import { useTenantsControllerDelete } from "@/api/generated";

export default function RotateTokenButton({ id, name = '' }: { id: string; name?: string }) {
    const { setSuccess, setError } = useToast();
    const { mutate, isPending } = useTenantsControllerDelete({
        mutation: {
            onSuccess: () => {
                setSuccess("New client secret generated");
                window.location.reload();
            },
            onError: (err) => {
                const e = axiosError(err);
                setError(e);
            }
        },
    });

    return(
        <DeleteModalLike
            modalId="deleteRotateModal"
            textButton="Rotate"
            subject="client secret application"
            name={name}
            isPending={isPending}
            onConfirm={() => mutate({ id })}
        />
    )
}