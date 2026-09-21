import { useExternalProviderControllerFindAll } from "@/api/generated";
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
                <div className="row g-4 mb-5 pb-5">
                    {list.map((item) => (
                        <div className="col-12 col-md-6 col-xl-4" key={item.idExternalProviders}>
                            <div className="card h-100 shadow-sm border-0">
                                <div className="card-body position-relative">
                                    <div className="mb-4">
                                        <img src={`https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/${item.name.toLowerCase()}.png`} alt={`${item.name} logo`} height="45"/>
                                    </div>
                                    <hr />

                                    <h5 className="mb-2">{item.name}</h5>
                                    <p className="text-muted mb-0">{item.description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}