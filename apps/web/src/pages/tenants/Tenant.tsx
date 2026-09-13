import { axiosError } from "@/api/axios-instance";
import type { Environment, UpdateTenantDto } from "@/api/generated/models";
import { useTenantsControllerFindAllEnvironments, useTenantsControllerFindById, useTenantsControllerUpdate } from "@/api/generated/tenants/tenants";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import DeleteTenantButton from "@/components/ui/buttons/delete/DeleteTenantButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import Warning from "@/components/ui/Warning";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";

export function Tenant() {
    // get all environments
    const { data: env = [] as Environment[], isLoading: loadEnv, error: errEnv } = useTenantsControllerFindAllEnvironments();
    useErrorToast(errEnv);
    
    // find tenant by ID
    const { id: idTenant } = useParams<{ id: string }>();
    const { data: tenant, isLoading: loadTenant, error: errTenant  } = useTenantsControllerFindById(idTenant ?? '', {
        query: { enabled: !!idTenant, },
    });
    useErrorToast(errTenant);

    // enable update tenant
    const [updating, setUpdating] = useState<boolean>(true);
    const onUpdate = () => {
        setUpdating(!updating);
    }

    // submit update
    const { register, handleSubmit } = useForm<UpdateTenantDto>();

    const { setSuccess, setError } = useToast();
    const { mutate, isPending } = useTenantsControllerUpdate({
        mutation: {
            onSuccess: () => {
                setSuccess("Tenant updated successfuly");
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

    const submit = (data: UpdateTenantDto) => {
        console.log(idTenant);
        console.log(data);
        mutate({ id: idTenant!, data: data });
    };

    // create error page
    if (!idTenant) return <p>Identifiant de tenant manquant.</p>;
    if (!tenant) return <p>Tenant introuvable.</p>;

    if (loadTenant || loadEnv) return <LoadingScreen />;
    return(
        <form  onSubmit={handleSubmit(submit)}>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Tenant setting</h1>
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
            <p className="text-muted mb-0">View and manage tenants.</p>
            <p>
                See<Link to="/dashboard/applications" className="text-primary"> applications </Link>in this tenant.
            </p>
            <hr className=""/>

            {/* Settings */}
            <div className="tab-pane fade show active" id="navs-justified-settings" role="tabpanel">
                <div>
                    <div className="container row">
                        <div className="col-12 col-xl-5">
                            <p className="fw-semibold">Basic information</p>
                        </div>
                        <div className="col-12 col-xl-7">
                            <div className="mb-3">
                                <label className="form-label" htmlFor="name">Name</label>
                                <input type="text" className="form-control" id="name" placeholder="tenant-name"  value={tenant.name} disabled/>   
                            </div>
                            <div className="mb-3">
                                <label className="form-label" htmlFor="friendly_name">Friendly Name</label>
                                <input type="text" className="form-control" id="friendly_name" placeholder="Your organization name" {...register('friendlyName')} defaultValue={tenant.friendlyName} disabled={!updating} required/>   
                            </div>
                        </div>
                        <hr className="my-5" />
                        <div className="col-12 col-xl-5">
                            <p className="fw-semibold">Organization properties</p>
                        </div>
                        <div className="col-12 col-xl-7">
                            <label className="form-label" htmlFor="name">Logo</label>
                            <div className="input-group">
                                <input type="text" className="form-control" id="logo" placeholder="https://" {...register('logo')} defaultValue={tenant.logo ?? ''} disabled={!updating} required/>
                            </div>
                            <div id="redirectUrls" className="form-text">
                                The URL of the logo to display for the tenant, if none, only the initial letter of the tenant name will set. Recommended size is
                                <span className="text-primary"> 150x150</span> .
                            </div>
                        </div>
                        <hr className="my-5" />
                        <div className="col-12 col-xl-5">
                            <p className="fw-semibold">Envrionment</p>
                            <p className="text-muted">An application development environment is a comprehensive workspace—whether hardware or software—that brings together the tools needed to design, code, test, and debug software without affecting the production version.</p>
                        </div>
                        <div className="col-12 col-xl-7 mb-4">
                            <div>
                                <label htmlFor="env" className="form-label">Tag</label>
                                <select  id="env" className="form-control" {...register('idEnvironment')} disabled>
                                    {env.map((e) => {
                                        if (e.idEnvironment === tenant.idEnvironment) return (<option value={e.idEnvironment} selected>{e.name}</option>)
                                        else return (<option value={e.idEnvironment}>{e.name}</option>)
                                    })}
                                </select>
                            </div>
                        </div>
                        <div className="col-xl-10"></div>
                        {/* <div className="col-xl-2">
                            <button className="btn btn-primary">Save</button>
                        </div> */}
                    </div>
                    <hr className="my-5" />
                    {/* Delete */}
                    {!tenant.isCurrent &&
                        <div className="bg-label-danger row p-3 rounded">
                            <Warning className="col-12 col-xl-10" type="danger" title="Delete the tenant" text="Deleting this tenant is irreversible. And all your apps & roles inside this tenant will be instantly deleted as well."/>
                            <div className="col-12 col-xl-2 m-auto p-auto">
                                <DeleteTenantButton id={tenant.idTenant} name={tenant.friendlyName}/>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </form>
    )
}