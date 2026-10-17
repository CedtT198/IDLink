import type { SignupDto } from "@/api/generated/models";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { axiosError } from "@/api/axios-instance";
import { useUsersControllerCreateEndUser } from "@/api/generated/user-dev/user-dev";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { ThemedPasswordField } from "@/components/inputs/ThemedPasswordField";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { ExternalProviderSignin } from "@/components/identity-provider/ExternalProviderSignin";
import { useApplicationsControllerPublicFindById } from "@/api/generated/applications/applications";
import { themeToCssVars } from "../branding/theme-to-css-vars";
import { useLoginDesign } from "../branding/use-login-design";
import "../branding/login-form.css";

export type SignupFormValues = SignupDto & { confirmPassword: string };

export function Register() {
    const [searchParams] = useSearchParams();
    const loginChallenge = searchParams.get("login_challenge") ?? "";
    // Idem Login.tsx : sert uniquement au thème visuel, jamais comme preuve
    // d'identité pour l'inscription elle-même (voir submit()).
    const idApp = searchParams.get("id_application") ?? undefined;
    const { data: app, isLoading: loadApp, error: errApp } = useApplicationsControllerPublicFindById(idApp!);
    useErrorToast(errApp);

    const { theme, isLoading: loadTheme  } = useLoginDesign(app?.idTenant);
    const themeVars = themeToCssVars(theme);

    const { register, control, handleSubmit, getValues, watch, formState: { errors } } = useForm<SignupFormValues>({
        defaultValues: {
            email: "",
            password: "",
            confirmPassword: "",
            name: "",
            firstName: "",
            phoneNumber: "",
        },
    });

    const [error, setError] = useState<string>();
    // Delete global error after a change
    useEffect(() => {
        const subscription = watch(() => {
            if (error) setError(undefined);
        });
        return () => subscription.unsubscribe();
    }, [watch, error]);

    const { setSuccess } = useToast();
    const navigate = useNavigate();

    const { mutate, isPending } = useUsersControllerCreateEndUser({
        mutation: {
            onSuccess: () => {
                setSuccess("Account created successfuly, please sign in.");
                navigate(`/auth?login_challenge=${loginChallenge}&id_application=${idApp}`);
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            },
        },
    });

    const submit = async (data: SignupFormValues) => {
        const { confirmPassword, ...rest } = data;
        // NB: le backend doit résoudre le tenant destinataire à partir de
        // `login_challenge` (opaque, signé par Hydra) — pas de `idTenant`
        // ici, qui n'est qu'un paramètre d'URL modifiable par l'utilisateur.
        const payload: SignupDto = {
            ...rest,
            phoneNumber: rest.phoneNumber?.trim() ? rest.phoneNumber : undefined,
        };
        mutate({
            params: { login_challenge: loginChallenge },
            data: payload
        });
    };

    if (loadTheme || loadApp) return <LoadingScreen />;
    return (
        <div className="d-flex align-items-center justify-content-center" style={{ minHeight: "100vh", background: theme.colors.pageBackground }}>
            <div className="lp" style={{ width: 460, ...themeVars }}>
                <div className="lp-logo">
                    <IDLinkLogo />
                </div>

                <div className="text-start">
                    <h4>It starts here</h4>
                    <p>Make your app auth system in an hour!</p>
                </div>

                <form onSubmit={handleSubmit(submit)}>
                    <div className="lp-row">
                        <div className="lp-field">
                            <label htmlFor="name" className="lp-label">
                                Name
                            </label>
                            <input type="text" className="lp-input" id="name" {...register("name")} placeholder="Enter your name" required />
                        </div>

                        <div className="lp-field">
                            <label htmlFor="firstName" className="lp-label">
                                First name
                            </label>
                            <input type="text" className="lp-input" id="firstName" {...register("firstName")} placeholder="Your first name" required />
                        </div>
                    </div>

                    <div className="lp-field">
                        <label htmlFor="email" className="lp-label">
                            Email
                        </label>
                        <input type="email" className="lp-input" id="email" {...register("email")} placeholder="Enter your email" required />
                    </div>

                    <Controller
                        name="password"
                        control={control}
                        rules={{
                            required: "Password required.",
                            maxLength: 50,
                        }}
                        render={({ field }) => (
                            <ThemedPasswordField id="password" value={field.value} onChange={field.onChange} showRules />
                        )}
                    />

                    <Controller
                        name="confirmPassword"
                        control={control}
                        rules={{
                            required: "Please confirm your password",
                            validate: (value) => value === getValues("password") || "Passwords don't match. Should be.",
                        }}
                        render={({ field }) => (
                            <ThemedPasswordField id="confirmPassword" label="Confirm your password" value={field.value} onChange={field.onChange} />
                        )}
                    />
                    {errors.confirmPassword && <div className="alert alert-danger">{errors.confirmPassword.message}</div>}
                    {error && <div className="alert alert-danger">{error}</div>}

                    <label className="lp-check">
                        <input type="checkbox" name="terms" required />
                        <span>
                            I agree to <a className="lp-link" href="javascript:void(0);">privacy policy &amp; terms</a>
                        </span>
                    </label>

                    <button type="submit" className="lp-btn lp-btn--primary" disabled={isPending}>
                        {isPending ? "Creating account..." : "Sign up"}
                    </button>
                    
                    <ExternalProviderSignin idApp={idApp} />
                </form>

                <p className="lp-foot">
                    Already have an account ?
                    <Link to={`/auth?login_challenge=${loginChallenge}&id_application=${idApp}`} className="lp-link">
                        <span> Sign in instead</span>
                    </Link>
                </p>

            </div>
        </div>
    );
}
