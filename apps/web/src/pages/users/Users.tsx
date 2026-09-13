import { useTenantsControllerFindAllUsers } from "@/api/generated";
import type { User } from "@/api/generated/models";
import { Copy } from "@/components/images/Copy";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateUserButton from "@/components/ui/buttons/create/CreateUserButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import UserAvatar from "@/components/ui/UserAvatar";
import { useTenantStore } from "@/store/tenant-store";
import { timeAgo } from "@/util/timeAgo";
import { Link } from "react-router-dom";

export function Users() {
    // fetch data
    const currentTenant = useTenantStore.getState().tenant!;

    const { data: users = [] as User[], isLoading: loadUser, error: errUser } = useTenantsControllerFindAllUsers(currentTenant.idTenant);
    useErrorToast(errUser);
    
    if (loadUser) return <LoadingScreen />;
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Users</h1>
                </div>
                <CreateUserButton/>
            </div>
            <p className="text-muted">Manage all tenant user identities by creating and provisioning users, resetting passwords, blocking and deleting accounts.</p>
            <hr />

            <div>
                {(!users || users.length===0) ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No users found.</p>
                        <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                    </div>
                ) : (
                    <>
                        {/* Search */}
                        <div className="d-flex mb-5">
                            <div className="input-group input-group-merge">
                                <span className="input-group-text" id="basic-addon-search31">
                                    <i className="bx bx-search"></i>
                                </span>
                                <input type="text" className="form-control" placeholder="Search by user name or his email..." aria-label="Search..." aria-describedby="basic-addon-search31"/>
                            </div>
                        </div>
                        {/* List */}
                        <div className="table-responsive text-nowrap rounded-3">
                            <table className="table border rounded-3">
                                <thead className="bg-label-secondary">
                                    <tr className="">
                                        <th>Name</th>
                                        <th>User ID</th>
                                        <th>Connection</th>
                                        <th>Latest login</th>
                                    </tr>
                                </thead>
                                <tbody className="table-border-bottom-0">
                                    {users.map((u) => (
                                        <tr>
                                            <td className="d-flex align-items-center">
                                                <div className="me-3">
                                                    <UserAvatar email={u.email} name={u.name} avatarUrl={u.avatarUrl} />
                                                </div>
                                                <div>
                                                    <Link to="/dashboard/user/56e273yui32" className="text-primary fw-semibold mb-0 d-block">{u.name} {u.firstName}</Link>
                                                    <span className="text-muted m-0">{u.email}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge bg-label-secondary me-2">{u.idUser}</span>
                                                <Copy text={u.idUser}/>
                                            </td>
                                            <td></td>
                                            <td>{timeAgo(u!.latestLog)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="text-center text-muted">
                            <span className="fw-bold">{users.length}</span>
                            <span> record(s)</span>
                        </div>
                    </>
                )}
            </div>
        </>
    )
}