import { axiosError } from "@/api/axios-instance";
import type { Environment, SetCurrentTenantDto, Tenant } from "@/api/generated/models";
import { useTenantsControllerFindAllEnvironments, useTenantsControllerFindAllForUser, useTenantsControllerSetCurrentTenant } from "@/api/generated/tenants/tenants";
import { useToast } from "@/components/providers/ToastProvider";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useAuthStore } from "@/store/auth-store";
import { useTenantStore } from "@/store/tenant-store";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";

export function ChooseTenant() {
    const currentUser = useAuthStore.getState().user!;
    
    const { data: tenants = [] as Tenant[], isLoading } = useTenantsControllerFindAllForUser(currentUser.id);
    const { data: env = [] as Environment[] } = useTenantsControllerFindAllEnvironments();

    const envById = new Map(env?.map((e) => [e.idEnvironment, e]));

    useEffect(() => {
        if (!tenants) return;
        console.log(tenants);
    }, [tenants]);

    // submit form | choose current tenant    
    const { setInfo, setError } = useToast();
    const navigate = useNavigate();

    const { mutate, isPending } = useTenantsControllerSetCurrentTenant({
        mutation: {
            onSuccess: (data) => {
                // console.log(data);
                useTenantStore.getState().setCurrentTenant(data);
                setInfo(`Switched to ${data.friendlyName}, redirecting to dashboard.`);
                navigate('/dashboard/tenants', { replace: true})
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });

    if (isLoading) return <LoadingScreen />;
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Choose Tenant</h1>
                </div>
            </div>
            <p className="text-muted">Select the tenant you want to work with for now..</p>
            <hr />
            <div>
                {(!tenants || tenants.length===0) ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No tenants found.</p>
                        <p className="text-muted">Try to<Link to={'/dashboard/tenants'} className="text-primary"> create.</Link></p>
                    </div>
                ) : (
                    <>
                        {/* List */}
                        <div className="table-responsive text-nowrap mb-4 rounded">
                            <table className="table border">
                                <thead className="bg-label-secondary">
                                    <tr className="">
                                        <th>Friendly Name</th>
                                        <th>Name</th>
                                        <th>Environment</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody className="table-border-bottom-0">
                                    {tenants.map((tenant) => {
                                        const e = envById.get(tenant.idEnvironment);
                                        return (
                                            <tr key={tenant.idTenant}>
                                                <td>{tenant.friendlyName}</td>
                                                <td>
                                                    <Link to={`/dashboard/tenant/${tenant.idTenant}`} className="text-primary fw-semibold d-block">{tenant.name}</Link>
                                                </td>
                                                <td>
                                                    <span className={`badge rounded-pill bg-label-${e?.name === 'Development' ? 'danger' : e?.name === 'Staging' ? 'info' : 'success'}`}>
                                                        {e?.name}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    {!tenant.isCurrent ? 
                                                        <button className="rounded p-2 btn-primary"disabled={isPending} onClick={() => mutate({ data: { idTenant: tenant.idTenant, idUser: currentUser.id } })}>
                                                            Choose
                                                        </button>
                                                        :
                                                        <p className="text-primary m-0">Selected</p>
                                                    }
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </>
    )
}