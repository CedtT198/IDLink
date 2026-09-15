import type { Application, Role } from "@/api/generated/models";
import { useErrorToast } from "../providers/ToastProvider";
import LoadingScreen from "../ui/LoadingScreen";
import { useRolesControllerFindAllRolesInApp } from "@/api/generated";
import { List } from "../roles/List";

type Props = {
    app: Application;
}

export function RolesTab({app}: Props) {
    // find roles by ID application
    const { data: roles = [] as Role[] , isLoading: loadRole, error: errRole } = useRolesControllerFindAllRolesInApp(app.idApplication);
    useErrorToast(errRole);

    if (loadRole) return <LoadingScreen />;
    return (
        <div>
            <List roles={roles}/>
        </div>
    )
}