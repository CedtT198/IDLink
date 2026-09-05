import type { SignupDto } from "@/api/generated/models";
import { useUsersControllerSignup } from "@/api/generated/users/users";
import PasswordInput from "@/components/inputs/PasswordInput";
import { Link, useNavigate } from "react-router-dom";
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState } from "react";
import type { AxiosError } from "axios";
import { useToast } from "@/components/providers/ToastProvider";
import { GoogleSignin } from "@/components/identity-provider/GoogleSignin";
import { TextDivider } from "@/components/ui/TextDivider";
import { IDLinkLogo } from "@/components/images/IDLinkLogo";

export type SignupFormValues = SignupDto & { confirmPassword: string };

export function Register() {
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
    
    const { mutate, isPending } = useUsersControllerSignup({
        mutation: {
            onSuccess: () => {
                navigate("/login");
                setSuccess("Account created successfuly, please sign in.");
            },
            onError: (err) => {
                const axiosErr = err as AxiosError<{ message: string; error: string; statusCode: number }>;
                const msg = axiosErr.response?.data?.message ?? 'An error occured, try again.';
                setError(msg);

                console.log(msg);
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
                        <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="terms-conditions" name="terms" required/>
                            <label className="form-check-label" htmlFor="terms-conditions">
                                I agree to <a href="javascript:void(0);">privacy policy & terms</a>
                            </label>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary d-grid w-100" disabled={isPending}>
                        {isPending ? "Creating account..." : "Sign up"}
                    </button>
                    <TextDivider text="or" />
                    <GoogleSignin />
                </form>


                <p className="text-center">
                    <span>Already have an account ? </span>
                    <Link to="/login">
                        <span>Sign in instead</span>
                    </Link>
                </p>
            </div>
        </div>
    )
}