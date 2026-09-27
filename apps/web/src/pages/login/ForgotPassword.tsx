import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";
import { useUsersControllerRequestReset } from "@/api/generated";
import { useState } from "react";
import type { RequestResetPasswordDto  } from "@/api/generated/models";
import { Link } from "react-router-dom";

export function ForgotPassword() {
    const { setSuccess, setError } = useToast();

    const { register, handleSubmit: handleRequest} = useForm<RequestResetPasswordDto>({
        defaultValues: {
            email: '',
        },
    });
    
    const [requestSent, setRequestSent] = useState<boolean>(false);
    const { mutate, isPending } = useUsersControllerRequestReset({
        mutation: {
            onSuccess: () => {
                setSuccess("Reset link sent successfully.");
                setRequestSent(true);
            },
            onError: (err: any) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });
    
    const submitRequest = async (data: RequestResetPasswordDto) => {
        console.log(data);
        mutate({ data });
    };


    return(
        <>
            {!requestSent ? (
                <div className="card">
                    <div className="card-body">
                        {/* Logo */}
                        <div className="app-brand m-0 justify-content-center">
                            <IDLinkLogo />
                        </div>
                        <div>
                            <h4 className="mb-2">Forgot your password?</h4>
                            <p className="mb-4">Enter your email address and we'll send you a link to reset your password.</p>

                            <form id="formAuthentication" className="mb-3" onSubmit={handleRequest(submitRequest)}>
                                <div className="mb-3">
                                    <input type="text" className="form-control" id="email" {...register('email')} placeholder="Enter your email" required/>
                                </div>

                                <button type="submit" className="btn btn-primary d-grid w-100" disabled={isPending}>
                                    {isPending ? "Sending..." : "Send Reset Link"}
                                </button>
                            </form>
                        </div>
                        <div className="text-center">
                            <Link to="/login" className="text-primary">← Back to login</Link>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center">
                    <h2 className="mb-1">Reset password email sent</h2>
                    <p className="mb-4 text-primary">You can close this window.</p>
                </div>
            )}
        </>
    )
}