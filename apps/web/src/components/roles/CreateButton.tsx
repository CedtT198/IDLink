import { axiosError } from "@/api/axios-instance";
import { getRolesControllerFindAllRolesInTenantQueryKey, useRolesControllerCreate, useTenantsControllerFindAllApplications } from "@/api/generated";
import type { Application, CreateRoleDto } from "@/api/generated/models";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { useForm } from "react-hook-form";
import LoadingScreen from "../ui/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

type CreateRoleFormValues = CreateRoleDto & { idApplication: string };

export default function CreateButton() {
    // get application
    const currentTenant = useTenantStore.getState().tenant!;

    const { data: apps = [] as Application[], isLoading: loadApps, error: errApp } = useTenantsControllerFindAllApplications(currentTenant.idTenant);
    useErrorToast(errApp);

    // submit form | create role
    const { register, handleSubmit, reset } = useForm<CreateRoleFormValues>();

    const queryClient = useQueryClient();
    const { setSuccess, setError } = useToast();
    const { mutate, isPending } = useRolesControllerCreate({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: getRolesControllerFindAllRolesInTenantQueryKey(currentTenant.idTenant),
                });
                setSuccess("Role created successfuly");
                reset();
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });
    
    const submit = (data: CreateRoleFormValues) => {
        const { idApplication, ...dto } = data;
        console.log(data);
        console.log(dto);
        mutate({ idApplication, data: dto });
    };

    if (loadApps) return <LoadingScreen/>
    return(
        <>
            <div className="my-3">
                <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#createRoleModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div>Create role</div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createRoleModal" tabIndex={-1} aria-hidden="true">
                    <form id="formAuthentication" className="mb-3" onSubmit={handleSubmit(submit)}>
                        <div className="modal-dialog modal-dialog-centered" role="document">
                            <div className="modal-content">
                                <div className="modal-header mb-0">
                                    <div>
                                        <h5 className="modal-title mb-0" id="modalCenterTitle">Create role</h5>
                                    </div>
                                </div>
                                {(apps.length == 0 || !apps) ? (
                                    <>
                                        <div className="modal-body text-center my-5 py-5">
                                            <p className="h1 mb-2">No applications found.</p>
                                            <p className="text-muted">
                                                Please <Link to='/dashboard/applications' className="text-danger" data-bs-dismiss="modal"> create an application </Link>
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
                                            <div className="mb-3">
                                                <label htmlFor="name" className="form-label">Name *</label>
                                                <input type="text" id="name" className="form-control" {...register('name')} placeholder="Moderator"/>
                                            </div>
                                            <div className="mb-3">
                                                <label htmlFor="idApplication" className="form-label">For which application *</label>
                                                <select id="idApplication" className="form-select" {...register('idApplication')}>
                                                    {apps.map((app) => (
                                                        <option key={app.idApplication} value={app.idApplication}>
                                                            {app.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="mb-3">
                                                <label htmlFor="description" className="form-label">Short description *</label>
                                                <input type="text" id="description" className="form-control" {...register('description')} placeholder="Manage users accounts."/>
                                            </div>
                                            <input type="hidden" {...register('idTenant')} defaultValue={currentTenant.idTenant}/>
                                        </div>
                                        <div className="modal-footer">
                                            <button type="button" className="btn btn-dark" data-bs-dismiss="modal">Close</button>
                                            <button type="submit" className="btn btn-primary" disabled={isPending}>
                                                {isPending ? "Creating role..." : "Save"}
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