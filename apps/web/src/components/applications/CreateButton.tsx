import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { Application, ApplicationType, CreateApplicationDto } from "@/api/generated/models";
import { useApplicationsControllerCreate, useApplicationsControllerFindAllTypes } from "@/api/generated/applications/applications";
import { Link, useNavigate } from "react-router-dom";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";
import { useTenantStore } from "@/store/tenant-store";
import { UrlTagInput } from "@/components/inputs/UrlTagInput";
import Warning from "../ui/Warning";
import { Modal } from "bootstrap";
import LoadingScreen from "../ui/LoadingScreen";
import { getTenantsControllerFindAllApplicationsQueryKey } from "@/api/generated";
import { useQueryClient } from "@tanstack/react-query";

interface AppTypePresentation {
    logo: string;
    alt: string;
    description: string;
}

export const App_TYPE_PRESENTATION_MAP: Record<string, AppTypePresentation> = {
    'Machine to machine': {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/app_type/native.png',
        alt: 'Phone picture that illustrate nativeness',
        description: 'Mobile, desktop, CLI and smart device apps running natively. e.g.: i',
    },
    'Single page application': {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/app_type/frontend.png',
        alt: 'HTML tag like',
        description: 'JavaScript front-end apps that run in the browser. e.g.: React, Vue, Angular',
    },
    'Regular web application': {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/app_type/web.png',
        alt: 'www inside a globe',
        description: 'Traditional web apps that run on a server. e.g.: PHP, Express, Django',
    },
};

export function getAppTypePresentation(name: string): AppTypePresentation {
    return App_TYPE_PRESENTATION_MAP[name];
}


export default function CreatenButton() {
    const currentTenant = useTenantStore.getState().tenant!;

    // get app types
    const { data: types, isLoading: loadTypes, error: errTypes } = useApplicationsControllerFindAllTypes();
    useErrorToast(errTypes);

    const appTypes = useMemo(() => {
    const list: ApplicationType[] = types ?? [];
        return list.map((type) => ({
            id: type.idApplicationType,
            name: type.name,
            ...getAppTypePresentation(type.name),
        }));
    }, [types]);
    
    // radio for card type
    const [selected, setSelected] = useState<string>('');
    useEffect(() => {
        if (appTypes.length > 0 && !selected) {
            const defaultEnv = appTypes.find((app) => app.name === 'Regular web application');
            if (defaultEnv) {
                setSelected(defaultEnv.id);
            }
        }
    }, [appTypes, selected]);


    const { register, handleSubmit, control, setValue, watch, reset } = useForm<CreateApplicationDto>({
        defaultValues: {
            redirectUris: []
        }
    });

    useEffect(() => {
        setValue('idApplicationType', selected);
    }, [selected, setValue]);


    // submit form | create application
    const navigate = useNavigate();
    const { setSuccess, setError } = useToast();

    const [details, setDetails] = useState<any>(null);
    const [ showDetails, setShowDetails] = useState<boolean>(false);

    const queryClient = useQueryClient();
    const { mutate, isPending } = useApplicationsControllerCreate({
        mutation: {
            onSuccess: async (data) => {
                // console.log(data);
                setDetails(data);
                setSuccess("Application create successfuly");
                setShowDetails(!showDetails);
                await queryClient.invalidateQueries({
                    queryKey: getTenantsControllerFindAllApplicationsQueryKey(currentTenant.idTenant),
                });
                
                reset();
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });
    
    const submit = (data: CreateApplicationDto) => {
        const payload = {
            ...data,
            name: `${data.name}`,
        };
        console.log(payload);
        mutate({ data: payload });
    };

    if (loadTypes || !currentTenant) return <LoadingScreen/>
    return(
        <>
            <div className="my-3">
                <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#createAppModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div>Create application</div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createAppModal" tabIndex={-1} aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            {!showDetails ? (
                                // Create form
                                <form id="formAuthentication" className="mb-3" onSubmit={handleSubmit(submit, (errors) => { console.log("Validation errors:", errors); })}>
                                    <div className="modal-header mb-0">
                                        <div>
                                            <h5 className="modal-title mb-0" id="modalCenterTitle">Create application</h5>
                                            <p className="text-muted mb-0">Select the right application type, way idlink will behave depends on that.</p>
                                        </div>
                                    </div>
                                    <div className="modal-body mb-1">
                                        <div className="mb-3">
                                            <label htmlFor="name" className="form-label">Name *</label>
                                            <input type="text" id="name" className="form-control" {...register('name')} placeholder="My application" required/>
                                            <div className="form-text">You can always change it in your app settings</div>
                                        </div>
                                        <div className="mb-3">
                                            <label htmlFor="domain" className="form-label">Domain *</label>
                                            <input type="text" id="domain" className="form-control" {...register('domain')} placeholder="my.application.dwqf32r23.idlink.com" required/>
                                        </div>
                                        <div className="mb-3">
                                            <label htmlFor="redirectUrls" className="form-label">Redirect urls *</label>
                                            <Controller
                                                name="redirectUris"
                                                control={control}
                                                // rules={{ validate: (value) => (value && value.length > 0) || "At least one URL must be set." }}
                                                render={({ field, fieldState  }) => (
                                                    <>
                                                        <UrlTagInput
                                                            id="redirectUrls"
                                                            value={field.value ?? []}
                                                            onChange={field.onChange}
                                                            onBlur={field.onBlur}
                                                            placeholder=""
                                                        />
                                                        {/* {fieldState.error && (
                                                            <div className="text-danger small mt-1">{fieldState.error.message}</div>
                                                        )} */}
                                                    </>
                                                )}
                                            />
                                            <div className="form-text">Make it separated by comma</div>
                                        </div>
                                        {/* <div className="mb-3">
                                            <label htmlFor="description" className="form-label">Description</label>
                                            <textarea id="description" className="form-control" placeholder="Describe your application in a few words"/>
                                        </div> */}
                                        <div>
                                            <label className="form-label">Choose application type *</label>
                                            <div className="d-xl-flex justify-content-between">
                                                {appTypes.map((type) => {
                                                    const isSelected = selected === type.id;
                                                    return (
                                                    <div
                                                        key={type.id}
                                                        className={`p-3 mx-1 border rounded-3 text-center app-type-card mb-3 ${isSelected ? 'app-type-card-selected' : ''}`}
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
                                                        <div>
                                                            <input type="hidden" {...register('idApplicationType')} value={selected} required/>
                                                            <img src={type.logo} alt={type.name} height={32} />
                                                        </div>
                                                        <div className="fw-semibold mt-2">{type.name}</div>
                                                        <hr />
                                                        <div className="text-muted small">{type.description}</div>
                                                    </div>
                                                    );
                                                })}
                                                <input type="hidden" {...register('idTenant')} defaultValue={currentTenant.idTenant}/>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-outline-dark" data-bs-dismiss="modal">Close</button>
                                        <button type="submit" className="btn btn-primary" disabled={isPending}>
                                            {isPending ? "Saving app..." : "Save"}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                // Details
                                <div>
                                    <div className="modal-header mb-0">
                                        <div>
                                            <h5 className="modal-title mb-0" id="modalCenterTitle">Application details</h5>
                                            <p className="text-muted mb-0">Please read carefully this following pop up before closing.</p>
                                        </div>
                                    </div>
                                    <div className="modal-body">
                                        <div className="row mb-3 align-items-center">
                                            <label className="col-sm-2 col-form-label" htmlFor="applicationName">App name</label>
                                            <div className="col-sm-9">
                                                <input type="text" className="form-control" id="applicationName" defaultValue={details.application.name} disabled/>
                                            </div>
                                        </div>
                                        <div className="row mb-3 align-items-center">
                                            <label className="col-sm-2 col-form-label" htmlFor="clientId">Client ID</label>
                                            <div className="col-sm-9">
                                                <input type="text" className="form-control" id="clientId"  defaultValue={details.application.clientId} disabled/>
                                            </div>
                                            <div className="col-sm-1">
                                                <button type="button" className="btn p-0 border-0 bg-transparent" onClick={() => navigator.clipboard.writeText(details.application.clientId ?? '')}>
                                                    <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" height={15} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="row mb-3 align-items-center">
                                            <label className="col-sm-2 col-form-label" htmlFor="clientSecret">Client secret</label>
                                            <div className="col-sm-9">
                                                <input type="text" className="form-control" id="clientSecret" defaultValue={details.clientSecret} disabled/>
                                            </div>
                                            <div className="col-sm-1">
                                                <button type="button" className="btn p-0 border-0 bg-transparent"
                                                    onClick={() => navigator.clipboard.writeText(details.clientSecret ?? '')}>
                                                    <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" height={15} />
                                                </button>
                                            </div>
                                        </div>
                                        <div>
                                            <Warning type="warning" title="Warning!" text="This Client Secret is visible ONLY this time so please make sure nobody to copy it and the Client ID and keep them secret."/>
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-dark" data-bs-dismiss="modal" onClick={() => {setShowDetails(false);}}>
                                            Done
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}