import { useRolesControllerCreate, useRolesControllerFindAllRolesInTenant } from "@/api/generated";
import type { Role } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateRoleButton from "@/components/ui/buttons/create/CreateRoleButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { Link } from "react-router-dom";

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
                        <div className="table-responsive text-nowrap rounded-3">
                            <table className="table border rounded-3">
                                <thead className="bg-label-secondary">
                                    <tr className="">
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody className="table-border-bottom-0">
                                    {roles.map((role) => (
                                        <tr>
                                            <td>
                                                <Link to="" className="text-primary d-block fw-semibold">{role.name}</Link>
                                            </td>
                                            <td>{role.description}</td>
                                            <td>
                                                <Link to="">
                                                    <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/setting.png' alt="" className="" height={14} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="text-center text-muted">
                            <span className="fw-bold">{roles.length}</span>
                            <span> record(s)</span>
                        </div>
                    </>
                )}
            </div>
        </>
    )
}