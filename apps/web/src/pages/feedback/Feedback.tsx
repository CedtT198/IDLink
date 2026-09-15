import { axiosError } from "@/api/axios-instance";
import { useFeedbacksControllerCreate } from "@/api/generated";
import type { CreateFeedbackDto } from "@/api/generated/models";
import { useToast } from "@/components/providers/ToastProvider";
import { useAuthStore } from "@/store/auth-store";
import { useForm } from "react-hook-form";

export function Feedback() {
    const currentUser = useAuthStore.getState().user!;

    const { register, handleSubmit, reset, watch } = useForm<CreateFeedbackDto>({
        defaultValues: {
            email: currentUser.email,
            rating: 1,
            idDeveloper: currentUser.id
        },
    });

    const rating = watch("rating");

    // submit form | create feedback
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
            <div>
                <div className="py-3 px-xl-5">
                    <div className="px-xl-5">
                        <div className="px-xl-5">
                            <form className="px-xl-5" onSubmit={handleSubmit(submit)}>
                                <div className="mb-4">
                                    <div className="mb-3">
                                        <label htmlFor="comment" className="form-label">Comment *</label>
                                        <textarea id="comment" className="form-control" {...register("comment", { required: true })}></textarea>
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="email" className="form-label">Email *</label>
                                        <input type="email" id="email" className="form-control" placeholder="example@gmail.com" {...register("email", { required: true })} />
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="rate" className="form-label">Rating *</label>
                                        <input type="range" className="form-range" min="1" max="10" step="1" id="rate" {...register("rating", { required: true, valueAsNumber: true })} />
                                        <div className="form-text text-center text-primary">{rating ?? 1}/10</div>
                                    </div>
                                </div>
                                <div>
                                    <button type="submit" className="btn btn-primary" disabled={isPending}>
                                        {isPending ? "Sending..." : "Submit"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}