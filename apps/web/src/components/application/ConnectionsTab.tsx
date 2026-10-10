import LoadingScreen from "../ui/loading/LoadingScreen";
import { useErrorToast } from "../providers/ToastProvider";
import { ProviderList } from "../authentication/ProviderList";
import type { ApplicationConnectionWithProvider, ExternalProvider } from "@/api/generated/models";
import { useApplicationConnectionsControllerFindAllByIdApplication, useExternalProviderControllerFindAll } from "@/api/generated";
import { ErrorPage } from "@/pages/ErrorPage";

interface Props {
    idApplication?: string
}

export function ConnectionsTab({idApplication}: Props) {
    if (!idApplication) {
        return (
            <ErrorPage
                code="401"
                title="Unauthorized access"
                message="Please make sure an application is selected to see the allowed external providers for end-user to user with it."
            />
        );
    }

    const { data: providers  = [] as ExternalProvider[], isLoading: loadProv, error: errProv } = useExternalProviderControllerFindAll();
    const { data: appConnections  = [] as ApplicationConnectionWithProvider[], isLoading: loadAppConn, error: errAppConn } = useApplicationConnectionsControllerFindAllByIdApplication(idApplication);
    
    useErrorToast(errProv);
    useErrorToast(errAppConn);

    if (loadProv || loadAppConn) return <LoadingScreen />;
    return (
        <div className="mb-5">
            <ProviderList appConnections={appConnections} providers={providers} idApplication={idApplication} />
        </div>
    )
}