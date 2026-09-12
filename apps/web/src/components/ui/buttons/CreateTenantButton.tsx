import { axiosError } from "@/api/axios-instance";
import type { CreateTenantDto, Environment } from "@/api/generated/models";
import { useTenantsControllerFindAllEnvironments, useTenantsControllerCreate, getTenantsControllerFindAllQueryKey } from "@/api/generated/tenants/tenants";
import { useToast } from "@/components/providers/ToastProvider";
import { useAuthStore } from "@/store/auth-store";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Modal } from "bootstrap";
import { useQueryClient } from "@tanstack/react-query";

interface EnvPresentation {
    logo: string;
    alt: string;
}

export const ENV_PRESENTATION_MAP: Record<string, EnvPresentation> = {
    Development: {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/tenant/code_empty.png',
        alt: 'HTML tag like picture',
    },
    Staging: {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/tenant/exam.png',
        alt: 'Paper with checked task picture',
    },
    Production: {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/tenant/rocket.png',
        alt: 'Rocket ship picture',
    },
};

export function getEnvPresentation(name: string): EnvPresentation {
    return ENV_PRESENTATION_MAP[name];
}


export default function CreateTenantButton({className="btn btn-primary d-flex align-items-center", active=false}) {
    const currentUser = useAuthStore.getState().user!;

    const { register, handleSubmit, setValue, watch, reset } = useForm<CreateTenantDto>();

    // Delete global error after a change
    const [error, setError] = useState<string>();
    useEffect(() => {
        const subscription = watch(() => {
            if (error) setError(undefined);
        });
        return () => subscription.unsubscribe();
    }, [watch, error]);

    // get environment
    const { data: environments } = useTenantsControllerFindAllEnvironments();
    const envTypes = useMemo(() => {
    const list: Environment[] = environments ?? [];
        return list.map((env) => ({
            id: env.idEnvironment,
            name: env.name,
            ...getEnvPresentation(env.name),
        }));
    }, [environments]);

    const [selected, setSelected] = useState<string>('');
    useEffect(() => {
        if (envTypes.length > 0 && !selected) {
            const defaultEnv = envTypes.find((env) => env.name === 'Development');
            if (defaultEnv) {
                setSelected(defaultEnv.id);
            }
        }
    }, [envTypes, selected]);

    useEffect(() => {
        setValue('idEnvironment', selected);
    }, [selected, setValue]);
    

    // submit form | create tenant
    const { setSuccess } = useToast();
    // const [justSucceeded, setJustSucceeded] = useState(false);
    const { mutate, isPending } = useTenantsControllerCreate({
        mutation: {
            onSuccess: () => {
                setSuccess("Tenant create successfuly");
                window.location.reload();
                // setJustSucceeded(true);
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });

    // const queryClient = useQueryClient();
    // useEffect(() => {
    //     if (!isPending && justSucceeded) {
    //         setSuccess("Tenant create successfuly");

    //         queryClient.invalidateQueries({
    //             queryKey: getTenantsControllerFindAllQueryKey(),
    //         });

    //         reset();
    //         setJustSucceeded(false);
    //     }
    // }, [isPending, justSucceeded, queryClient, reset, setSuccess]);
    

    const submit = (data: CreateTenantDto) => {
        const payload = {
            ...data,
            name: `${data.name}.idlink.com`,
        };
        console.log(payload);
        mutate({ data: payload });
    };

    return(
        <>
            <div className="my-3">
                <button type="button" className={className} data-bs-toggle="modal" data-bs-target="#createTenantModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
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
                                        <div className="alert alert-info">
                                            <p className="mb-0 fw-bold">What is a tenant ?</p>
                                            <p className="mb-0 ms-3">A tenant is essentially an isolated space that groups together the users, applications, roles, permissions, and configurations of a single client.</p>
                                        </div>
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
                                            {envTypes.map((type) => {
                                                const isSelected = selected === type.id;
                                                return (
                                                <div
                                                    key={type.id}
                                                    className={`p-1 mx-1 border rounded-3 text-center app-type-card mb-3 mb-xl-0 ${isSelected ? 'app-type-card-selected' : ''}`}
                                                    onClick={() => setSelected(type.id)}
                                                    role="radio"
                                                    aria-checked={isSelected}
                                                    tabIndex={0}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            e.preventDefault();
                                                            setSelected(type.id);
                                                        }
                                                    }}
                                                >
                                                    <div className="d-flex m-0 align-items-center justify-content-center">
                                                        <input type="hidden" {...register('idEnvironment')} value={selected} required/>
                                                        <img src={type.logo} alt={type.alt} height={15} className="mx-1" />
                                                        <p className="mx-1 my-0 fw-semibold">{type.name}</p>
                                                    </div>
                                                </div>
                                                );
                                            })}
                                            <input type="hidden" {...register('idUser')} defaultValue={currentUser.id}/>
                                        </div>
                                        <div className="form-text">Differentiate between development, staging and production environments. Higher rate limits are applied to public cloud tenants tagged as Production with a paid subscription.</div>
                                    </div>
                                    {error && (
                                        <div className="alert alert-danger">{error}</div>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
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
