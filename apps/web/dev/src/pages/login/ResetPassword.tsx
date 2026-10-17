import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { Controller, useForm } from "react-hook-form";
import { axiosError } from "@/api/axios-instance";
import { useUsersControllerResetPassword } from "@/api/generated";
import type {  ResetPasswordDto  } from "@/api/generated/models";
import PasswordInput from "@/components/inputs/PasswordInput";
import { useToast } from "@/components/providers/ToastProvider";
import { Link, useNavigate } from "react-router-dom";
import { TextDivider } from "@/components/ui/TextDivider";

export type ResetFormValues = ResetPasswordDto & { confirmPassword: string };

export function ResetPassword() {
    const { setSuccess, setError } = useToast();

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const { control, handleSubmit, getValues, formState: { errors } } = useForm<ResetFormValues>({
        defaultValues: {
            token: token || '',
            password: '',
            confirmPassword: '',
        },
    });
    
    const navigate = useNavigate();
    const { mutate, isPending } = useUsersControllerResetPassword({
        mutation: {
            onSuccess: () => {
                setSuccess("Password reset successfuly, please sign in.");
                navigate("/login");
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });
    
    const submit = async (data: ResetFormValues) => {
        const { confirmPassword, ...rest } = data;
        mutate({ data: rest });
    };

    if (!token) return <>You are not allowed here</>
    return(
    <div className="card">
        <div className="card-body">
            {/* Logo */}
            <div className="app-brand m-0 justify-content-center">
                <IDLinkLogo />
            </div>

            <div>
                <h4 className="mb-2">Reset your password</h4>
                <p className="mb-4">Please write your new password.</p>

                <form id="formAuthentication" className="mb-3" onSubmit={handleSubmit(submit)}>
                    <Controller
                        name="password"
                        control={control}
                        rules={{
                            required: 'Password required.',
                            maxLength: 50,
                        }}
                        render={({ field }) => (
                            <PasswordInput
                                id="password"
                                name="password"
                                value={field.value}
                                onChange={field.onChange}
                                enableConstraint={true}
                            />
                        )}
                    />

                    <Controller
                        name="confirmPassword"
                        control={control}
                        rules={{
                            required: 'Please confirm your password',
                            validate: (value) => value === getValues('password') || 'Passwords don\'t match. Should be.',
                        }}
                        render={({ field }) => (
                            <PasswordInput
                                id="confirmPassword"
                                name="confirmPassword"
                                label="Confirm your password"
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />
                    {errors.confirmPassword && (
                        <div className="alert alert-danger">{errors.confirmPassword.message}</div>
                    )}

                    <button type="submit" className="btn btn-primary d-grid w-100" disabled={isPending}>
                        {isPending ? "Resetting..." : "Reset Password"}
                    </button>
                </form>
            </div>
            <div className="text-center">
                <p className="mb-1">The link will expire in
                    <span className="text-primary"> 3 minutes</span>.
                </p>
                <TextDivider text="or" />

                <p className="mb-5">Send new link?
                    <Link to="/forgot-password" className="text-primary"> Click here</Link>.
                </p>
                <Link to="/login" className="text-primary">← Back to login</Link>
            </div>
        </div>
    </div>
    )
}