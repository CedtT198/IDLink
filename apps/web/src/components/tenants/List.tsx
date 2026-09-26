import type { Environment, Tenant } from "@/api/generated/models";
import { Link, useNavigate } from "react-router-dom";
import LoadingScreen from "../ui/LoadingScreen";
import { getTenantsControllerFindAllDevTenantsQueryKey, useTenantsControllerFindAllEnvironments, useTenantsControllerSetCurrentTenant } from "@/api/generated";
import { useErrorToast, useToast } from "../providers/ToastProvider";
import { useTenantStore } from "@/store/tenant-store";
import { axiosError } from "@/api/axios-instance";
import { useAuthStore } from "@/store/auth-store";
import { useQueryClient } from "@tanstack/react-query";
import { getEnvPresentation } from "./CreateButton";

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
                            <th>Created</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody className="table-border-bottom-0">
                        {tenants.map((tenant) => {
                            const e = envById.get(tenant.idEnvironment);
                            const envImg = getEnvPresentation(e!.name);
                            return (
                                <tr key={tenant.idTenant}>
                                    <td className="d-flex align-items-center">
                                            <div className="mx-1 bg-label-secondary p-2 rounded">
                                                <img src={envImg.img} alt={envImg.alt} height={25} />
                                            </div>
                                            <div className="mx-1">
                                                <Link to={`/dashboard/tenant/${tenant.idTenant}`} className="text-primary fw-semibold  d-block mb-0">{tenant.friendlyName}</Link>
                                                <span className={`badge rounded-pill bg-label-${e?.name === 'Development' ? 'danger' : e?.name === 'Staging' ? 'info' : 'success'}`}>
                                                    {e?.name}
                                                </span>
                                            </div>
                                        </td>
                                    <td>{tenant.name}</td>
                                    <td>{new Date(tenant.creationDate).toLocaleDateString()}</td>
                                    <td className="text-center">
                                        {!tenant.isCurrent ? 
                                            <button className="rounded btn py-1 px-auto btn-primary" disabled={isPending} onClick={() => mutate({ data: { idTenant: tenant.idTenant } })}>
                                                Choose
                                            </button>
                                            :
                                            <button className="rounded btn py-1 px-auto btn-outline-primary">Selected</button>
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