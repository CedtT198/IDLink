import PasswordInput from "@/components/inputs/PasswordInput";
import type { SignupFormValues } from "@/pages/auth/Register";
import { Controller, useForm } from "react-hook-form";

export default function CreateUserButton() {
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
    
    return(
        <>
            <div className="my-3">
                <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#createRoleModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div>
                        Create user
                    </div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createRoleModal" tabIndex={-1} aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header mb-0">
                                <div>
                                    <h5 className="modal-title mb-0" id="modalCenterTitle">Create user</h5>
                                    {/* <p className="text-muted mb-0">Select the right application cause the working of idlink depends on that.</p> */}
                                </div>
                            </div>
                            <div className="modal-body mb-3">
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
                                    <input type="email" className="form-control" id="email" {...register('email')} placeholder="Enter your email" required/>
                                </div>
            
                                <div className="mb-3">
                                    <label htmlFor="phoneNumber" className="form-label">Phone number</label>
                                    <input type="text" className="form-control" id="phoneNumber" {...register('phoneNumber')} placeholder="+261 34 786 22"/>
                                    <div id="floatingInputHelp" className="form-text">
                                        This field is optional..
                                    </div>
                                </div>
            
                                <Controller
                                    name="password"
                                    control={control}
                                    rules={{
                                        required: 'Please confirm your password',
                                        maxLength: 50,
                                    }}
                                    render={({ field }) => (
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            label="password"
                                            value={field.value}
                                            onChange={field.onChange}
                                        />
                                    )}  
                                />
                                <div className="alert alert-info">
                                    {/* <p className="mb-0 fw-bold">What is a tenant ?</p> */}
                                    <p className="mb-0 ms-3">By creating user with this UI, the connection will automatically set <span className="fw-semibold">local</span> by default.</p>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
                                <button type="button" className="btn btn-primary">Save</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}