import type { Environment } from "@/api/generated/models";
import { useTenantsControllerFindAllEnvironments } from "@/api/generated/tenants/tenants";
import { useErrorToast } from "@/components/providers/ToastProvider";
import { SettingsTab } from "@/components/tenants/SettingsTab";
import { useTenantSettingsForm } from "@/components/tenants/useTenantSettingsForm";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { Link, useParams } from "react-router-dom";

export function Tenant() {
    // get all environments
    const { data: env = [] as Environment[], isLoading: loadEnv, error: errEnv } = useTenantsControllerFindAllEnvironments();
    useErrorToast(errEnv);
    
    // find tenant by ID
    const { id: idTenant } = useParams<{ id: string }>();
    const { tenant, loadTenant, updating, onUpdate, register, handleSubmit, submit } = useTenantSettingsForm(idTenant);

    // if (!idTenant) return <p>Identifiant de tenant manquant.</p>;
    // if (!tenant) return <p>Tenant introuvable.</p>;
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
            <div className="tab-pane fade show active mt-5" id="navs-justified-settings" role="tabpanel">
                <SettingsTab tenant={tenant} env={env} register={register} updating={updating} />
            </div>
        </form>
    )
}