import type { SignupDto } from "@/api/generated/models";
import PasswordInput from "@/components/inputs/PasswordInput";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState } from "react";
import { useToast } from "@/components/providers/ToastProvider";
import { GoogleSignin } from "@/components/identity-provider/GoogleSignin";
import { TextDivider } from "@/components/ui/TextDivider";
import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { axiosError } from "@/api/axios-instance";
import { useUsersControllerCreateDev } from "@/api/generated";
import { PrivacyTermsModal } from "@/components/policy/PrivacyTermsModal";
import { FacebookSignin } from "@/components/identity-provider/FacebookSignin";

export type SignupFormValues = SignupDto & { confirmPassword: string };

export function Register() {
    const [agreed, setAgreed] = useState(false);

    const [params] = useSearchParams();
    const loginChallenge = params.get('login_challenge') ?? '';

    const { register, control, handleSubmit, getValues, watch, formState: { errors },} = useForm<SignupFormValues>({
        defaultValues: {
            email: '',
            password: '',
            confirmPassword: '',
            name: '',
            firstName: '',
            phoneNumber: '',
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
    
    // test toest
    // setSuccess("Account created successfuly, please sign in.");
    
    const { mutate, isPending } = useUsersControllerCreateDev({
        mutation: {
            onSuccess: () => {
                setSuccess("Account created successfuly, please sign in.");
                navigate("/login");
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });
    
    const submit = async (data: SignupFormValues) => {
        const { confirmPassword, ...rest } = data;
        const payload: SignupDto = {
            ...rest,
            phoneNumber: rest.phoneNumber?.trim() ? rest.phoneNumber : undefined,
        };
        mutate({ data: payload });
    };

    return(
        <div className="card">
            <div className="card-body">
                {/* Logo */}
                <div className="app-brand m-0 justify-content-center">
                    <IDLinkLogo />
                </div>
                {/* Logo */}
                <h4 className="mb-2">It starts here</h4>
                <p className="mb-4">Make your app auth system in an hour!</p>

                <form id="formAuthentication" className="mb-3" onSubmit={handleSubmit(submit)}>
                    <div className="mb-3 row">
                        <div className="col-6">
                            <label htmlFor="name" className="form-label">Name</label>
                            <input type="text" className="form-control" id="name" {...register('name')} placeholder="Enter your name"required/>
                        </div>

                        <div className="col-6">
                            <label htmlFor="firstName" className="form-label">First name</label>
                            <input type="text" className="form-control" id="firstName" {...register('firstName')} placeholder="Your first name"required/>
                        </div>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email</label>
                        <input type="email" className="form-control" id="email"{...register('email')} placeholder="Enter your email" required/>
                    </div>

                    {/* <div className="mb-3">
                        <label htmlFor="phoneNumber" className="form-label">Phone number</label>
                        <input type="text" className="form-control" id="phoneNumber" {...register('phoneNumber')} placeholder="+261 34 786 22"/>
                        <div id="floatingInputHelp" className="form-text">
                            This field is optional..
                        </div>
                    </div> */}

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
                    {error && (
                        <div className="alert alert-danger">{error}</div>
                    )}

                    <div className="mb-3">
                        <div className="">
                            {/* <input className="form-check-input" type="checkbox" id="terms-conditions" name="terms" required/> */}
                            Please agree to the <PrivacyTermsModal agreed={agreed} onAgreedChange={setAgreed} /> to continue.
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary d-grid w-100" disabled={isPending || !agreed}>
                        {isPending ? "Creating account..." : "Sign up"}
                    </button>
                    <TextDivider text="or" />
                    <GoogleSignin />
                    <FacebookSignin />
                </form>


                <p className="text-center">
                    <span>Already have an account? </span>
                    <Link to={`/auth?login_challenge=${loginChallenge}`}>
                        <span>Sign in instead</span>
                    </Link>
                </p>
            </div>
        </div>
    )
}