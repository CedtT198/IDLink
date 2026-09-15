import { useApplicationsControllerDelete } from "@/api/generated";
import DeleteModalLike from "../ui/buttons/delete/DeleteModalLike";
import { useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";
import { useNavigate } from "react-router-dom";

export default function DeleteButton({ id, name = '' }: { id: string; name?: string }) {
    const { setSuccess, setError } = useToast();
    const navigate = useNavigate();
    const { mutate, isPending } = useApplicationsControllerDelete({
        mutation: {
            onSuccess: () => {
                setSuccess("Application deleted successfuly");
                navigate('/dashboard/applications');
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
            modalId="deleteAppModal"
            textButton="Delete"
            subject="application"
            name={name}
            isPending={isPending}
            onConfirm={() => mutate({ id })}
        />
    )
}