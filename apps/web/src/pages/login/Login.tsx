import type { LoginDto } from "@/api/generated/models";
import { GoogleSignin } from "@/components/identity-provider/GoogleSignin";
import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { TextDivider } from "@/components/ui/TextDivider";
import PasswordInput from "@/components/inputs/PasswordInput";
import type { AxiosError } from "axios";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";
import { useToast } from "@/components/providers/ToastProvider";
import { consumeReturnTo } from "@/components/others/authRedirect";
import { FacebookSignin } from "@/components/identity-provider/FacebookSignin";
import { ErrorPage } from "../ErrorPage";
import { useAuthControllerPostLoginDeveloper } from "@/api/generated/authentication/authentication";

export function Login() {
    const [searchParams] = useSearchParams();
    const loginChallenge = searchParams.get('login_challenge') ?? '';

    useEffect(() => {
        const target = consumeReturnTo('/auth');
        if (target !== '/auth') {
            navigate(`${target}?login_challenge=${loginChallenge}`, { replace: true });
        }
    }, [loginChallenge]);


    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    console.log(isAuthenticated);
    
    const { register, control, watch, handleSubmit} = useForm<LoginDto>();
    
    // Delete global error after a change
    const [error, setError] = useState<string>();
    useEffect(() => {
        const subscription = watch(() => {
            if (error) setError(undefined);
        });
        return () => subscription.unsubscribe();
    }, [watch, error]);
        

    const navigate = useNavigate();
    const { setError: setErrorToast } = useToast();
    const { mutate, isPending } = useAuthControllerPostLoginDeveloper({
        mutation: {
            onSuccess: (data) => {
                console.log(data);
                if (data) {
                    window.location.href = data;
                }
            },
            onError: (err) => {
                const axiosErr = err as AxiosError<{ message: string; error: string; statusCode: number }>;

                const errorCode = axiosErr.response?.data?.error;
                const message = axiosErr.response?.data?.error;
                if (errorCode === 'login_challenge_expired') {
                    navigate('/login');
                    setErrorToast(message!);
                }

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

    const logEror = searchParams.get('error');
    if (logEror) {
        return (
            <ErrorPage
                code="500"
                title="Internal Server Error"
                message={logEror}
            />
        )
    }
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
                {error && (
                    <div className="alert alert-danger">{error}</div>
                )}

                <div className="mb-3">
                    <div className="d-flex justify-content-between">
                        <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="remember-me" />
                            <label className="form-check-label" htmlFor="remember-me"> Remember Me </label>
                        </div>
                        
                        <Link to="/forgot-password">
                            <small>Forgot Password?</small>
                        </Link>
                    </div>
                </div>

                <button type="submit" className="btn btn-primary d-grid w-100" disabled={isPending}>
                    {isPending ? "Login..." : "Sign in"}
                </button>
                <TextDivider text="or" />
                <GoogleSignin />
                <FacebookSignin />
            </form>

            <p className="text-center">
                <span>New on our platform? </span>
                <Link to={`/register?login_challenge=${loginChallenge}`}>
                    <span>Create an account</span>
                </Link>
            </p>
        </div>
    </div>
    )
}