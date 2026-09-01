import { useAuthControllerGetLogin, useAuthControllerPostLogin } from "@/api/generated/auth/auth";
import type { LoginDto } from "@/api/generated/models";
import { GoogleSignin } from "@/components/identity-provider-button/GoogleSignin";
import { IDLinkLogo } from "@/components/others/IDLinkLogo";
import { TextDivider } from "@/components/others/TextDivider";
import PasswordInput from "@/components/PasswordInput";
import type { AxiosError } from "axios";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";

export function Login() {
    const [searchParams] = useSearchParams();
    const loginChallenge = searchParams.get('login_challenge') ?? '';
    
    // const { data, isLoading } = useAuthControllerGetLogin(
    //     { login_challenge: loginChallenge },
    //     { query: { enabled: !!loginChallenge } }
    // );

    const { register, control, handleSubmit} = useForm<LoginDto>();
    
    const [error, setError] = useState<string>();
    const { mutate, isPending } = useAuthControllerPostLogin({
        mutation: {
            onSuccess: () => {
                // if (data?.redirect_to) {
                //     window.location.href = data.redirect_to;
                // }
            },
            onError: (err) => {
                const axiosErr = err as AxiosError<{ message: string; error: string; statusCode: number }>;
                const msg = axiosErr.response?.data?.message ?? 'An error occured, try again.';
                setError(msg);

                console.log(msg);
            }
        },
    });

    const submit = (formData: LoginDto) => {
        mutate({
            params: { login_challenge: loginChallenge },
            data: formData,
        });
    };

    return(
    <div className="card">
        <div className="card-body">
            {/* Logo */}
            <div className="app-brand m-0 justify-content-center">
                <IDLinkLogo />
            </div>
            {/* Logo  */}
            <h4 className="mb-2">Welcome to IDLink</h4>
            <p className="mb-4">Please sign-in to your account to start building your authentication.</p>

            <form id="formAuthentication" className="mb-3" onSubmit={handleSubmit(submit)}>
                <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input type="text" className="form-control" id="email" {...register('email')} placeholder="Enter your email"/>
                </div>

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
                            value={field.value ?? ''}
                            onChange={field.onChange}
                        />
                    )}
                />

                <div className="mb-3">
                    <div className="d-flex justify-content-between">
                        <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="remember-me" />
                            <label className="form-check-label" htmlFor="remember-me"> Remember Me </label>
                        </div>
                        
                        <a href="auth-forgot-password-basic.html">
                            <small>Forgot Password?</small>
                        </a>
                    </div>
                </div>

                <button type="submit" className="btn btn-primary d-grid w-100" disabled={isPending}>
                    {isPending ? "Login..." : "Sign in"}
                </button>
                <TextDivider text="or" />
                <GoogleSignin />
            </form>

            <p className="text-center">
                <span>New on our platform? </span>
                <Link to="/register">
                    <span>Create an account</span>
                </Link>
            </p>
        </div>
    </div>
    )
}