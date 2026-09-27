import { useRolesControllerFindAllRolesInTenant } from "@/api/generated";
import type { Role } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateRoleButton from "@/components/roles/CreateButton";
import { RoleList } from "@/components/roles/RoleList";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";

export function Roles() {
    // fetch data
    const currentTenant = useTenantStore.getState().tenant!;

    const { data: roles = [] as Role[], isLoading: loadRole, error: errRole } = useRolesControllerFindAllRolesInTenant(currentTenant.idTenant);
    useErrorToast(errRole);
    
    if (loadRole) return <LoadingScreen />;
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Roles</h1>
                </div>
                <CreateRoleButton/>
            </div>
            <p className="text-muted">Create and manage Roles for your applications. Roles will contain soon <span className="text-primary">collections of Permissions</span> and can be assigned to Users.</p>
            <hr />
            <div>
                {(!roles || roles.length===0) ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No roles found.</p>
                        <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                    </div>
                ) : (
                    <>
                        {/* Search */}
                        <div className="d-flex mb-3">
                            <div className="input-group input-group-merge">
                                <span className="input-group-text" id="basic-addon-search31">
                                    <i className="bx bx-search"></i>
                                </span>
                                <input type="text" className="form-control" placeholder="Search by application name..." aria-label="Search..." aria-describedby="basic-addon-search31"/>
                            </div>
                        </div>
                        {/* List */}
                        <RoleList roles={roles}/>
                    </>
                )}
            </div>
        </>
    )
}