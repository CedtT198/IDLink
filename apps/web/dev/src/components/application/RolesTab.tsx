import type { Application, Role } from "@/api/generated/models";
import { useErrorToast } from "../providers/ToastProvider";
import LoadingScreen from "../ui/loading/LoadingScreen";
import { useRolesControllerFindAllRolesInApp } from "@/api/generated";
import { RoleList } from "../roles/RoleList";

type Props = {
    app: Application;
}

export function RolesTab({app}: Props) {
    // find roles by ID application
    const { data: roles = [] as Role[] , isLoading: loadRole, error: errRole } = useRolesControllerFindAllRolesInApp(app.idApplication);
    useErrorToast(errRole);

    if (loadRole) return <LoadingScreen />;
    return (
        <>
            {(!roles || roles.length===0) ? (
                <div className="text-center my-4 py-4">
                    <p className="h1 mb-1">No roles found.</p>
                    <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                </div>
            ) : (
                <div className="mb-5">
                    <RoleList roles={roles}/>
                </div>
            )}
        </>
    )
}