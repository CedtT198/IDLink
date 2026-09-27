import { useExternalProviderControllerFindAll } from "@/api/generated/external-providers/external-providers";
import { ProviderList } from "@/components/authentication/ProviderList";
import { useErrorToast } from "@/components/providers/ToastProvider";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { Link } from "react-router-dom";

export interface ExternalProvider {
    idExternalProviders: string;
    name: string;
    description: string;
}

export function ExternalProviders() {
    const { data: list = [] as ExternalProvider[], isLoading, error } = useExternalProviderControllerFindAll();
    useErrorToast(error);

    if (isLoading) return <LoadingScreen />;
    return (
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">External providers</h1>
                </div>
            </div>

            <p className="text-muted">
                See all the connection provider to let the user login with it in your applications.
                You can enable or disable them in your
                <Link to="/dashboard/applications" className="text-primary"> Application/Connections</Link>.
            </p>

            <hr />

            <div>
                {/* Search */}
                <div className="d-flex mb-4">
                    <div className="input-group input-group-merge">
                        <span className="input-group-text" id="basic-addon-search31">
                            <i className="bx bx-search"></i>
                        </span>

                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search by name..."
                            aria-label="Search..."
                            aria-describedby="basic-addon-search31"
                        />
                    </div>
                </div>

                {/* Providers */}
                <ProviderList connections={list}/>
            </div>
        </>
    );
}