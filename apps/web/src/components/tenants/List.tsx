import type { Environment, Tenant } from "@/api/generated/models";
import { Link, useNavigate } from "react-router-dom";
import LoadingScreen from "../ui/LoadingScreen";
import { getTenantsControllerFindAllDevTenantsQueryKey, useTenantsControllerFindAllEnvironments, useTenantsControllerSetCurrentTenant } from "@/api/generated";
import { useErrorToast, useToast } from "../providers/ToastProvider";
import { useTenantStore } from "@/store/tenant-store";
import { axiosError } from "@/api/axios-instance";
import { useAuthStore } from "@/store/auth-store";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
    tenants: Tenant[]
}

export function List({tenants}: Props) {
    // fetch data for list
    const { data: env = [] as Environment[], isLoading: loadEnv, error: errEnv } = useTenantsControllerFindAllEnvironments();
    const envById = new Map(env?.map((e) => [e.idEnvironment, e]));
    useErrorToast(errEnv);

    // set new current tenant
    const currentUser = useAuthStore.getState().user!;

    const { setInfo, setError } = useToast();
    const navigate = useNavigate();

    const queryClient = useQueryClient();
    const { mutate, isPending } = useTenantsControllerSetCurrentTenant({
        mutation: {
            onSuccess: async (data) => {
                useTenantStore.getState().setCurrentTenant(data);
                setInfo(`Switched to ${data.friendlyName}, redirecting to dashboard.`);
                navigate('/dashboard/tenants', { replace: true});

                await queryClient.invalidateQueries({
                    queryKey: getTenantsControllerFindAllDevTenantsQueryKey(currentUser.id),
                });
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });

    if (loadEnv) return <LoadingScreen />;
    return (
        <div>
            <div className="table-responsive text-nowrap rounded">
                <table className="table table-hover border rounded align-middle">
                    <thead className="bg-label-secondary">
                        <tr className="">
                            <th>Friendly Name</th>
                            <th>Name</th>
                            <th>Environment</th>
                            <th>Created</th>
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
                                    <td>{new Date(tenant.creationDate).toLocaleDateString()}</td>
                                    <td className="text-center">
                                        {!tenant.isCurrent ? 
                                            <button className="rounded p-2 btn-primary"disabled={isPending} onClick={() => mutate({ data: { idTenant: tenant.idTenant, idDev: currentUser.id } })}>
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
            
            <div className="text-center text-muted">
                <span className="fw-bold">{tenants.length}</span>
                <span> record(s)</span>
            </div>
        </div>
    )
}