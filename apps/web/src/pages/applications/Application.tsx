import { axiosError } from "@/api/axios-instance";
import { useApplicationsControllerFindAllTypes, useApplicationsControllerFindById, useApplicationsControllerUpdate } from "@/api/generated";
import type { ApplicationType, UpdateApplicationDto } from "@/api/generated/models";
import { Copy } from "@/components/images/Copy";
import { UrlTagInput } from "@/components/inputs/UrlTagInput";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import ApplicationLogo from "@/components/ui/ApplicationLogo";
import DeleteApplicationButton from "@/components/ui/buttons/delete/DeleteApplicationButton";
import RotateTokenButton from "@/components/ui/buttons/delete/RotateTokenButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import Warning from "@/components/ui/Warning";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";

export function Application() {
    // get app types
    const { data: types = [] as ApplicationType[], isLoading: loadTypes, error: errType } = useApplicationsControllerFindAllTypes();
    useErrorToast(errType);

    const typeById = new Map(types?.map((t) => [t.idApplicationType, t]));

    // find tenant by ID
    const { id: idApp } = useParams();
    const { data: app, isLoading: loadApp, error: errApp } = useApplicationsControllerFindById(idApp ?? '', {
        query: { enabled: !!idApp, },
    });
    useErrorToast(errApp);
    
    // enable update application
    const [updating, setUpdating] = useState<boolean>(true);
    const onUpdate = () => {
        setUpdating(!updating);
    }

    const { register, handleSubmit, control, reset } = useForm<UpdateApplicationDto>({
        defaultValues: {
            redirectUris: app?.redirectUris
        }
    });

    // refill redirect urls field
    useEffect(() => {
        if (app) {
            reset({ redirectUris: app.redirectUris ?? [] });
        }
    }, [app, reset]);

    // submit update
    const { setSuccess, setError } = useToast();
    const { mutate, isPending } = useApplicationsControllerUpdate({
        mutation: {
            onSuccess: () => {
                setSuccess("Application updated successfuly");
                window.location.reload();
            },
            onError: (err) => {
                const e = axiosError(err);
                setError(e);
            }
        },
    });

    useEffect(() => {
        setUpdating(!updating);
    }, [isPending])

    const submit = (data: UpdateApplicationDto) => {
        console.log(data);
        mutate({ id: idApp!, data: data });
    };
    
    // create error page
    if (!app) return <p>Identifiant de application manquant.</p>;
    if (loadApp || loadTypes) return <LoadingScreen />;
    return(
        <form  onSubmit={handleSubmit(submit)}>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div className="d-flex">
                    <div className="pt-2">
                        <ApplicationLogo name={app.name}/>
                    </div>
                    <div>
                        <h2 className="text-dark mb-1">{app.name}</h2>
                        <p className="text-muted">{typeById.get(app.idApplicationType)?.name} • Client ID:
                            <span className="badge bg-label-secondary mx-1">{app.clientId}</span>
                            <Copy text={app.clientId}/>
                        </p>
                    </div>
                </div>
                {/* Update button */}
                {!updating && <button className="btn btn-primary" onClick={onUpdate}>Update</button>}
                {updating && 
                    <div>
                        <button className="btn btn-secondary me-1" onClick={onUpdate}>Cancel</button>
                        <button className="btn btn-primary ms-1" type="submit">Save changes</button>
                    </div>
                }
            </div>
            <p className="text-muted">Your application details and settings.</p>

            <div className="nav-align-top mb-4">
                <ul className="nav nav-tabs" role="tablist">
                    <li className="nav-item">
                        <button type="button" className="nav-link active rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-settings" aria-controls="navs-justified-settings" aria-selected="true">
                            Settings
                        </button>
                    </li>
                    <li className="nav-item">
                        <button type="button" className="nav-link rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-connections" aria-controls="navs-justified-connections" aria-selected="false">
                            Connections
                        </button>
                    </li>
                </ul>
                <hr className="my-0"/>
                <div className="tab-content">
                    {/* Settings */}
                    <div className="tab-pane fade show active" id="navs-justified-settings" role="tabpanel">
                        <div>
                            <div className="container row">
                                <div className="col-12 col-xl-5">
                                    <p className="fw-semibold">Basic information</p>
                                </div>
                                <div className="col-12 col-xl-7">
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="name">Name *
                                            <Copy text={app.name}/>
                                        </label>
                                        <input type="text" className="form-control" id="name" {...register('name')} defaultValue={app.name} disabled={!updating} required/>   
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="domain">Domain
                                            <Copy text={app.domain}/>
                                        </label>
                                        <input type="text" className="form-control" id="domain"  defaultValue={app.domain} disabled/>   
                                        <div id="redirectUrls" className="form-text">
                                            Lorem ipsum dolor, sit amet consectetur adipisicing elit.
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="clientID">Client ID
                                            <Copy text={app.clientId}/>
                                        </label>
                                        <input type="text" className="form-control" id="clientID"  defaultValue={app.clientId} disabled/>   
                                        <div id="redirectUrls" className="form-text">
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Omnis eius culpa dolorum
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="clientSecret">Client Secret 
                                            <Copy text={app.clientSecret}/>
                                        </label>
                                        <input type="text" className="form-control" id="clientSecret"  defaultValue={app.clientSecret} disabled/>   
                                        <div id="redirectUrls" className="form-text">
                                            Cannot be seen anymore, if you don't remember your Client Secret, you need
                                            <Link to="" className="text-primary">to generate a new one.</Link>
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="basic-default-message">Description</label>
                                        <textarea id="basic-default-message" className="form-control" placeholder="Describe your application in a few words." {...register('description')} defaultValue={app.description ?? ''} disabled={!updating}></textarea>
                                    </div>
                                </div>
                                <hr className="my-5" />
                                <div className="col-12 col-xl-5">
                                    <p className="fw-semibold">Application properties</p>
                                </div>
                                <div className="col-12 col-xl-7">
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="appType">Application Type</label>
                                        <input type="text" className="form-control" id="appType" defaultValue={typeById.get(app.idApplicationType)?.name} disabled/>   
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="logo">Logo</label>
                                        <div className="input-group">
                                            <input type="text" className="form-control" id="logo" placeholder="https://" {...register('logo')} defaultValue={app.logo ?? ''} disabled={!updating}/>
                                        </div>
                                        <div id="redirectUrls" className="form-text">
                                            The URL of the logo to display for the tenant, if none, only the initial letter of the tenant name will set. Recommended size is
                                            <span className="text-primary"> 150x150</span> .
                                        </div>
                                    </div>
                                </div>
                                <hr className="my-5" />
                                <div className="col-12 col-xl-5">
                                    <p className="fw-semibold">Application URIs</p>
                                </div>
                                <div className="col-12 col-xl-7">
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="redirectUrls">Redirect callback URLs</label>
                                        <Controller
                                            name="redirectUris"
                                            control={control}
                                            render={({ field  }) => (
                                                <>
                                                    <UrlTagInput
                                                        id="redirectUrls"
                                                        value={field.value ?? []}
                                                        onChange={field.onChange}
                                                        onBlur={field.onBlur}
                                                        disable={!updating}
                                                    />
                                                </>
                                            )}
                                        />
                                        <div id="redirectUrls" className="form-text">
                                            Add allowed callback URLs for redirecting users after login. Press Enter or Space after each URL. Placeholders are supported in the subdomain or domain name only. Invalid URLs and any URLs not included in this list are rejected.
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <hr className="my-5" />
                        </div>
                    </div>
                    {/* Connections */}
                    <div className="tab-pane fade" id="navs-justified-connections" role="tabpanel">
                        <div>
                            <div className="d-xl-flex p-1 rounded-3">
                                <div className="flex-shrink-0">
                                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/google.png" alt="google" className="me-3" height="30" />
                                </div>
                                <div className="flex-grow-1 row">
                                    <div className="col-9 mb-sm-0 mb-2">
                                        <h6 className="mb-0">Google</h6>
                                        <small className="text-muted">Calendar and contacts</small>
                                    </div>
                                    <div className="col-3 text-end">
                                        <div className="form-check form-switch">
                                            <input className="form-check-input float-end" type="checkbox" role="switch" />
                                        </div>
                                    </div>
                                </div>
                            </div><hr />
                            <div className="d-xl-flex p-1 rounded-3">
                                <div className="flex-shrink-0">
                                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/facebook.png" alt="google" className="me-3" height="30" />
                                </div>
                                <div className="flex-grow-1 row">
                                    <div className="col-9 mb-sm-0 mb-2">
                                        <h6 className="mb-0">Facebook</h6>
                                        <small className="text-muted">Calendar and contacts</small>
                                    </div>
                                    <div className="col-3 text-end">
                                        <div className="form-check form-switch">
                                            <input className="form-check-input float-end" type="checkbox" role="switch" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Danger zone */}
            <div>
                <div className="bg-label-danger row p-3 mb-2 rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Delete the app" text="Warning! Deleting this application is irreversible. And all your apps using this client ID will stop working instantly. "/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <DeleteApplicationButton id={app.idApplication} name={app.name}/>
                    </div>
                </div>
                <div className="bg-label-danger row p-3 rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Generate new token" text="Be aware! The previous Client Secret won't be valid anymore. You will need to update your code. "/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <RotateTokenButton id={app.idApplication} name={app.name}/>
                    </div>
                </div>
            </div>
        </form>
    )
}