import { useTenantsControllerFindAllUsers } from "@/api/generated";
import type { User } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateButton from "@/components/users/CreateButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { UserList } from "@/components/users/UserList";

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
                <CreateButton/>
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
                        <UserList users={users}/>
                    </>
                )}
            </div>
        </>
    )
}