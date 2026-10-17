import { useAuthStore } from "@/store/auth-store";
import { RoleList } from "../roles/RoleList";
import { useErrorToast } from "../providers/ToastProvider";
import LoadingScreen from "../ui/loading/LoadingScreen";
import type { Role } from "@/api/generated/models";
import { useRolesControllerFindUserRoles } from "@/api/generated";

export function RolesTab() {
    // fetch data
    const currentUser = useAuthStore.getState().user!;

    const { data: roles = [] as Role[], isLoading: load, error: err } = useRolesControllerFindUserRoles(currentUser.id);
    useErrorToast(err);
    
    if (load) return <LoadingScreen />;
    return (
        <>
            {(!roles || roles.length===0) ? (
                <div className="text-center my-4 py-4">
                    <p className="h1 mb-1">No roles found.</p>
                    <p className="text-muted">Try to<span className="text-primary"> assign.</span></p>
                </div>
            ) : (
                <div className="mb-5">
                    <RoleList roles={roles}/>
                </div>
            )}
        </>
    )
}