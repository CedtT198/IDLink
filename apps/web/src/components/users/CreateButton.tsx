import PasswordInput from "@/components/inputs/PasswordInput";
import { Controller, useForm } from "react-hook-form";
import Warning from "../ui/Warning";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import type { Application, SignupDto } from "@/api/generated/models";
import { axiosError } from "@/api/axios-instance";
import { getTenantsControllerFindAllUsersQueryKey, useTenantsControllerFindAllApplications, useUsersControllerCreateUserFromUI } from "@/api/generated";
import { useTenantStore } from "@/store/tenant-store";
import LoadingScreen from "../ui/LoadingScreen";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

type CreateUserFormValues = SignupDto & { idApplication: string };

export default function CreateButton() {
    // get application
    const currentTenant = useTenantStore.getState().tenant!;
    
    const { data: apps = [] as Application[], isLoading: loadApps, error: errApp } = useTenantsControllerFindAllApplications(currentTenant.idTenant);
    useErrorToast(errApp);

    // submit form | create user
    const { register, handleSubmit, control, reset } = useForm<CreateUserFormValues>();

    const { setSuccess, setError } = useToast();

    const queryClient = useQueryClient();
    const { mutate, isPending } = useUsersControllerCreateUserFromUI({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: getTenantsControllerFindAllUsersQueryKey(currentTenant.idTenant),
                });
                setSuccess("User created successfuly");
                reset();
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });
    
    const submit = (data: CreateUserFormValues) => {
        const { idApplication, ...dto } = data;
        console.log(data);
        console.log(dto);
        mutate({ idApplication, data: dto });
    };

    if (loadApps || !currentTenant) return <LoadingScreen/>
    return(
        <>
            <div className="my-3">
                <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#createRoleModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div>Create user</div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createRoleModal" tabIndex={-1} aria-hidden="true">
                    <form id="formAuthentication" className="mb-3" onSubmit={handleSubmit(submit)}>
                        <div className="modal-dialog modal-dialog-centered" role="document">
                            <div className="modal-content">
                                <div className="modal-header mb-0">
                                    <div>
                                        <h5 className="modal-title mb-0" id="modalCenterTitle">Create user</h5>
                                        {/* <p className="text-muted mb-0">Select the right application cause the working of idlink depends on that.</p> */}
                                    </div>
                                </div>
                                {(apps.length == 0 || !apps) ? (
                                    <>
                                        <div className="modal-body text-center my-5 py-5">
                                            <p className="h1 mb-2">No applications found.</p>
                                            <p className="text-muted">
                                                Please <Link to='' className="text-danger" data-bs-dismiss="modal"> create an application </Link>
                                                before trying to create a new user.
                                            </p>
                                        </div>
                                        <div className="modal-footer">
                                            <button type="button" className="btn btn-dark" data-bs-dismiss="modal">Close</button>
                                        </div>
                                    </>
                                ):(
                                    <>
                                        <div className="modal-body">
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
                                                    This field is optional.
                                                </div>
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
                                                <label htmlFor="phoneNumber" className="form-label">Application *</label>
                                                <select id="idApplication" className="form-select" {...register('idApplication')}>
                                                    {apps.map((app) => (
                                                        <option key={app.idApplication} value={app.idApplication}>
                                                            {app.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <div id="floatingInputHelp" className="form-text">
                                                    In which application the user should operate by default?
                                                </div>
                                            </div>

                                            <Warning title="Information" text="By creating user with this UI, the 'user connection' will automatically set local by default."/>
                                        </div>
                                        <div className="modal-footer">
                                            <button type="button" className="btn btn-dark" data-bs-dismiss="modal">Close</button>
                                            <button type="submit" className="btn btn-primary" disabled={isPending}>
                                                    {isPending ? "Creating user..." : "Save"}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}