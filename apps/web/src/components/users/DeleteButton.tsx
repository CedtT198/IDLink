import DeleteModalLike from "../ui/buttons/delete/DeleteModalLike";
import { useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";
import { useNavigate } from "react-router-dom";
import { useUsersControllerDelete } from "@/api/generated";

export default function DeleteButton({ id, name = '' }: { id: string; name?: string }) {
    const { setSuccess, setError } = useToast();
    const navigate = useNavigate();
    const { mutate, isPending } = useUsersControllerDelete({
        mutation: {
            onSuccess: () => {
                setSuccess("User deleted successfuly");
                navigate('/dashboard/users');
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
            modalId="deleteUserModal"
            textButton="Delete"
            subject="user"
            name={name}
            isPending={isPending}
            onConfirm={() => mutate({ id })}
        />
    )
}