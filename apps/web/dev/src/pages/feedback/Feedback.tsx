import { axiosError } from "@/api/axios-instance";
import { useFeedbacksControllerCreate } from "@/api/generated";
import type { CreateFeedbackDto } from "@/api/generated/models";
import FeedbackForm from "@/components/feedback/FeedbackForm";
import { useToast } from "@/components/providers/ToastProvider";
import { useAuthStore } from "@/store/auth-store";
import { useForm } from "react-hook-form";

export function Feedback() {
    const currentUser = useAuthStore.getState().user!;

    const { register, handleSubmit, reset, watch } = useForm<CreateFeedbackDto>({
        defaultValues: {
            email: currentUser.email ?? currentUser.name+' '+currentUser.firstName,
            rating: 1,
            idDeveloper: currentUser.id
        },
    });

    const rating = watch("rating");

    const { setSuccess, setError } = useToast();
    const { mutate, isPending } = useFeedbacksControllerCreate({
        mutation: {
            onSuccess: async () => {
                setSuccess("Feedback sent successfuly");
                reset();
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });

    const submit = (data: CreateFeedbackDto) => {
        mutate({ data });
    };

    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Feedback</h1>
                </div>
            </div>
            <p className="text-muted">Share with us your experience using <span className="text-primary">IDLink</span>, either it's bad or good, please let us know.</p>
            <hr />

            {/* Form */}
            <FeedbackForm register={register} handleSubmit={handleSubmit} submit={submit} isPending={isPending} rating={rating}/>
        </>
    )
}