import { axiosError } from "@/api/axios-instance";
import type { CreateTenantDto, Environment } from "@/api/generated/models";
import { useTenantsControllerFindAllEnvironments, useTenantsControllerCreate, getTenantsControllerFindAllDevTenantsQueryKey } from "@/api/generated/tenants/tenants";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { useAuthStore } from "@/store/auth-store";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Modal } from "bootstrap";
import { useQueryClient } from "@tanstack/react-query";
import Warning from "../ui/Warning";
import LoadingScreen from "../ui/LoadingScreen";

export default function CreateButton({className="btn btn-primary d-flex align-items-center", active=false, firstTime=false}) {
    const currentUser = useAuthStore.getState().user!;

    const { register, handleSubmit, setValue, reset } = useForm<CreateTenantDto>();

    // get environment
    const { data: environments = [] as Environment[], isLoading: loadEnv, error: errEnv } = useTenantsControllerFindAllEnvironments();
    useErrorToast(errEnv);

    const [selected, setSelected] = useState<string>('');
    useEffect(() => {
        if (environments.length > 0 && !selected) {
            const defaultEnv = environments.find((env) => env.name === 'Development');
            if (defaultEnv) {
                setSelected(defaultEnv.idEnvironment);
            }
        }
    }, [environments, selected]);

    useEffect(() => {
        setValue('idEnvironment', selected);
    }, [selected, setValue]);
    

    // submit form | create tenant
    const { setSuccess, setError } = useToast();
    const queryClient = useQueryClient();
    const { mutate, isPending } = useTenantsControllerCreate({
        mutation: {
            onSuccess: async () => {
                if (!firstTime) {
                    await queryClient.invalidateQueries({
                        queryKey: getTenantsControllerFindAllDevTenantsQueryKey(currentUser.id),
                    });
                    setSuccess("Tenant create successfuly");
                    reset();
                }
                else {
                    setSuccess("Redirecting you to dashboard...");
                    window.location.reload();
                }
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });    

    const submit = (data: CreateTenantDto) => {
        const payload = {
            ...data,
            name: `${data.name}.idlink.com`,
        };
        console.log(payload);
        mutate({ data: payload });
    };

    if (loadEnv) return <LoadingScreen />;
    return(
        <>
            <div className="my-3">
                <button type="button" className={className} data-bs-toggle="modal" data-bs-target="#createTenantModal">
                    <div className="me-3 pb-1">
                        <img src='/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div className="">Create Tenant</div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createTenantModal" tabIndex={-1} aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <form id="formAuthentication" className="mb-3" onSubmit={handleSubmit(submit)}>
                            <div className="modal-content">
                                <div className="modal-header mb-0">
                                    <div>
                                        <h5 className="modal-title mb-0" id="modalCenterTitle">Create tenant</h5>
                                        <p className="text-muted">Your tenant creation is limited depending on your <span className="text-primary">subscription.</span></p>
                                        <Warning title="What is a tenant ?" text="A tenant is essentially an isolated space that groups together the users, applications, roles, permissions, and configurations of a single client." />
                                    </div>
                                </div>
                                <hr />
                                <div className="modal-body mb-1">
                                    <div className="mb-3">
                                        <label htmlFor="name" className="form-label">Friendly Name*</label>
                                        <input type="text" className="form-control" placeholder="Enter your tenant name" {...register('friendlyName')} required/>
                                    </div>
                                    <label htmlFor="name" className="form-label">Name*</label>
                                    <div className="input-group input-group-merge mb-0">
                                        <input type="text" className="form-control" {...register('name')} placeholder="tenant-" aria-label="Tenant name" aria-describedby="tenantName" required/>
                                        <span className="input-group-text" id="tenantName">.idlink.com</span>
                                    </div>
                                    <div className="form-text mb-4">Tenant name cannot contain spaces.</div>
                                    <div className="mb-3">
                                        <label className="form-label">Environment *</label>
                                        <div className="d-xl-flex justify-content-between">
                                            {environments.map((env) => {
                                                const isSelected = selected === env.idEnvironment;
                                                return (
                                                <div
                                                    key={env.idEnvironment}
                                                    className={`p-1 mx-1 border rounded-3 text-center app-type-card mb-3 mb-xl-0 ${isSelected ? 'app-type-card-selected' : ''}`}
                                                    onClick={() => setSelected(env.idEnvironment)}
                                                    role="radio"
                                                    aria-checked={isSelected}
                                                    tabIndex={0}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            e.preventDefault();
                                                            setSelected(env.idEnvironment);
                                                        }
                                                    }}
                                                >
                                                    <div className="d-flex m-0 align-items-center justify-content-center">
                                                        <input type="hidden" {...register('idEnvironment')} value={selected} required/>
                                                        <img src={env.img} alt={env.name} height={15} className="mx-1" />
                                                        <p className="mx-1 my-0 fw-semibold">{env.name}</p>
                                                    </div>
                                                </div>
                                                );
                                            })}
                                            <input type="hidden" {...register('idDev')} defaultValue={currentUser.id}/>
                                        </div>
                                        <div className="form-text">Differentiate between development, staging and production environments. Higher rate limits are applied to public cloud tenants tagged as Production with a paid subscription.</div>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-dark" data-bs-dismiss="modal">Close</button>
                                    <button type="submit" className="btn btn-primary" disabled={isPending}>
                                        {isPending ? "Creating tenant..." : "Save"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}
