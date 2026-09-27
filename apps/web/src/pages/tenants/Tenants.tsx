import type { TenantWithEnvironment } from "@/api/generated/models";
import { useTenantsControllerFindAllDevTenants } from "@/api/generated/tenants/tenants";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateButton from "@/components/tenants/CreateButton";
import { TenantList } from "@/components/tenants/TenantList";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useAuthStore } from "@/store/auth-store";

export function Tenants({ firstTime }: { firstTime?: boolean }) {
    const currentUser = useAuthStore.getState().user!;
    
    // fetch data
    const { data: tenants = [] as TenantWithEnvironment[], isLoading: loadTenant, error: errTenant } = useTenantsControllerFindAllDevTenants(currentUser.id);
    useErrorToast(errTenant);

    if (loadTenant) return <LoadingScreen />;
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Tenants</h1>
                </div>
                <CreateButton firstTime={firstTime} />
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
                        <TenantList tenants={tenants}/>
                    </>
                )}
            </div>
        </>
    )
}