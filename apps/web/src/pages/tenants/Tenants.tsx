import type { Environment, Tenant } from "@/api/generated/models";
import { useTenantsControllerFindAllEnvironments, useTenantsControllerFindAllForUser } from "@/api/generated/tenants/tenants";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateTenantButton from "@/components/ui/buttons/create/CreateTenantButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useAuthStore } from "@/store/auth-store";
import { Link } from "react-router-dom";

export function Tenants() {
    const currentUser = useAuthStore.getState().user!;
    
    // fetch data
    const { data: tenants = [] as Tenant[], isLoading: loadTenant, error: errTenant } = useTenantsControllerFindAllForUser(currentUser.id);
    const { data: env = [] as Environment[], isLoading: loadEnv, error: errEnv } = useTenantsControllerFindAllEnvironments();

    const envById = new Map(env?.map((e) => [e.idEnvironment, e]));

    useErrorToast(errTenant);
    useErrorToast(errEnv);


    if (loadTenant || loadEnv) return <LoadingScreen />;
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Tenants</h1>
                </div>
                <CreateTenantButton/>
            </div>
            <p className="text-muted">View and manage tenants associated with your Team.</p>
            <hr />

            <div>
                {(!tenants || tenants.length===0) ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No tenants found.</p>
                        <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                    </div>
                ) : (
                    <>
                        {/* Search */}
                        <div className="d-flex my-3">
                            <div className="input-group input-group-merge me-2">
                                <span className="input-group-text" id="basic-addon-search31">
                                    <i className="bx bx-search"></i>
                                </span>
                                <input type="text" className="form-control" placeholder="Search ..." aria-label="Search..." aria-describedby="basic-addon-search31"/>
                            </div>
                        </div>
                        {/* List */}
                        <div className="table-responsive text-nowrap rounded">
                            <table className="table border">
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
                                                <td>
                                                    <Link to={`/dashboard/tenant/${tenant.idTenant}`}>
                                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/setting.png' alt="" className="" height={14} />
                                                    </Link>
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
                    </>
                )}
            </div>
        </>
    )
}