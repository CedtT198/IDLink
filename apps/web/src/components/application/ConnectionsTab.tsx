import LoadingScreen from "../ui/LoadingScreen";
import { useErrorToast } from "../providers/ToastProvider";
import { useExternalProviderControllerFindAll } from "@/api/generated/external-providers/external-providers";
import { ProviderList } from "../authentication/ProviderList";
import type { ExternalProvider } from "@/pages/authentication/ExternalProviders";

interface AppConn {
    idExternalProvider: string;
    idApplication: string;
    name: string;
    description: string;
    isUsed: boolean;
}

export function ConnectionsTab() {
    const { data: list = [] as ExternalProvider[], isLoading, error } = useExternalProviderControllerFindAll();
    useErrorToast(error);

    if (isLoading) return <LoadingScreen />;

    return (
        <div className="mb-5">
            <ProviderList connections={list}/>
            
            {list.map((p) => {
                // const t = typeById.get(app.idApplicationType);
                return (
                    <>
                        {/* <div className="d-xl-flex p-1 rounded-3 shadow-sm border-0 p-3">
                            <div className="flex-shrink-0">
                                <img src={`/img/icons/brands/${p.name.toLowerCase()}.png`} alt={`${p.name} logo`} className="me-3" height="30" />
                            </div>
                            <div className="flex-grow-1 row ">
                                <div className="col-9 mb-sm-0 mb-2">
                                    <h6 className="mb-0">{p.name}</h6>
                                    <small className="text-muted">{p.description}</small>
                                </div>
                                
                                <div className="col-3 text-end">
                                    {p.isUsed ? (
                                        <>
                                            <button type="button" className="btn btn-icon btn-outline-white text-danger">
                                                <img src="/img/icons/delete.png" alt="Delete" height="20" />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button type="button" className="btn btn-icon btn-outline-white text-secondary">
                                                <img src="/img/sidebar/plus-full-square.png" alt="Add" height="20" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div> */}
                    </>
                )})}
        </div>
    )
}