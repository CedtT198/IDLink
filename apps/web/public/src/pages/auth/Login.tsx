import type { LoginDto } from "@/api/generated/models";
import type { AxiosError } from "axios";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { ThemedPasswordField } from "@/components/inputs/ThemedPasswordField";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { ErrorPage } from "../ErrorPage";
import { ExternalProviderSignin } from "@/components/identity-provider/ExternalProviderSignin";
import { useApplicationsControllerPublicFindById } from "@/api/generated/applications/applications";
import { useAuthControllerPostLoginPublic } from "@/api/generated/authentication/authentication";
import { themeToCssVars } from "../branding/theme-to-css-vars";
import { useLoginDesign } from "../branding/use-login-design";
import "../branding/login-form.css";

export function Login() {
    const [searchParams] = useSearchParams();
    const loginChallenge = searchParams.get("login_challenge") ?? "";
    const clientName = searchParams.get("client_name") ?? "";

    const idApp = searchParams.get("id_application") ?? undefined;
    const { data: app, isLoading: loadApp, error: errApp } = useApplicationsControllerPublicFindById(idApp!);
    console.log({ idApp, app, loadApp, errApp })
    useErrorToast(errApp);

    const { theme, isLoading: loadTheme  } = useLoginDesign(app?.idTenant);
    const themeVars = themeToCssVars(theme);


    const { register, control, watch, handleSubmit } = useForm<LoginDto>();

    // Supprime l'erreur globale dès que l'utilisateur retape quelque chose
    const [error, setError] = useState<string>();
    useEffect(() => {
        const subscription = watch(() => {
            if (error) setError(undefined);
        });
        return () => subscription.unsubscribe();
    }, [watch, error]);

    useEffect(() => {
        setError(searchParams.get("error") ?? "");
    }, [searchParams.get("error")]);

    const navigate = useNavigate();
    const { setError: setErrorToast } = useToast();
    const { mutate, isPending } = useAuthControllerPostLoginPublic({
        mutation: {
            onSuccess: (data) => {
                if (data) {
                    window.location.href = data;
                }
            },
            onError: (err) => {
                const axiosErr = err as AxiosError<{ message: string; error: string; statusCode: number }>;

                const errorCode = axiosErr.response?.data?.error;
                const message = axiosErr.response?.data?.error;
                if (errorCode === "login_challenge_expired") {
                    navigate(`/auth?login_challenge=${loginChallenge}&id_application=${idApp}&error=Login challenge expired, please try again.`);
                    setErrorToast(message!);
                }

                const msg = axiosErr.response?.data?.message ?? "An error occured, try again.";
                setError(msg);
            },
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
    if (loadTheme || loadApp) return <LoadingScreen />;
    return (
        <div className="d-flex align-items-center justify-content-center" style={{ minHeight: "100vh", background: theme.colors.pageBackground }}>
            <div className="lp" style={{ width: 400, ...themeVars }}>
                <div className="lp-logo">
                    <IDLinkLogo />
                </div>

                <h4>Welcome to IDLink</h4>
                <p>
                    {clientName
                        ? `Please sign in to continue to ${clientName}.`
                        : "Please sign-in to your account to start building your authentication."}
                </p>

                <form onSubmit={handleSubmit(submit)}>
                    <div className="lp-field">
                        <label htmlFor="email" className="lp-label">
                            Email
                        </label>
                        <input type="text" className="lp-input" id="email" {...register("email")} placeholder="Enter your email" />
                    </div>

                    <Controller
                        name="password"
                        control={control}
                        rules={{
                            required: "Password required.",
                            maxLength: 50,
                        }}
                        render={({ field }) => (
                            <ThemedPasswordField id="password" value={field.value ?? ""} onChange={field.onChange} />
                        )}
                    />
                    {error && <div className="alert alert-danger">{error}</div>}

                    <div className="lp-check-row">
                        <label className="lp-check" style={{ margin: 0 }}>
                            <input type="checkbox" id="remember-me" />
                            <span>Remember me</span>
                        </label>
                        <Link to={`/forgot-password?login_challenge=${loginChallenge}`} className="lp-link">
                            Forgot password?
                        </Link>
                    </div>

                    <button type="submit" className="lp-btn lp-btn--primary" disabled={isPending}>
                        {isPending ? "Login..." : "Sign in"}
                    </button>

                    <ExternalProviderSignin idApp={idApp} />
                </form>

                <p className="lp-foot">
                    New on our platform?
                    <Link to={`/register?login_challenge=${loginChallenge}&id_application=${idApp ?? ""}`} className="lp-link">
                        <span> Create an account</span>
                    </Link>
                </p>

            </div>
        </div>
    );
}
