import { axiosError } from "@/api/axios-instance";
import type { ApplicationConnectionWithProvider, ExternalProvider } from "@/api/generated/models"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "../providers/ToastProvider";
import { getApplicationConnectionsControllerFindAllByIdApplicationQueryKey, useApplicationConnectionsControllerCreate, useApplicationConnectionsControllerDelete } from "@/api/generated";
import LoadingScreen from "../ui/LoadingScreen";
import { Spinner } from "../ui/Spinner";

interface Props {
    idApplication: string,
    providers: ExternalProvider[],
    appConnections?: ApplicationConnectionWithProvider[],
}

export function ProviderList({ idApplication, providers, appConnections = [] }: Props) {
    const queryClient = useQueryClient();
    const { setInfo, setError } = useToast();

    const refetchList = async () =>
        await queryClient.invalidateQueries({
            queryKey: getApplicationConnectionsControllerFindAllByIdApplicationQueryKey(idApplication),
        });

    const { mutate: createConnection, isPending: isCreating } = useApplicationConnectionsControllerCreate({
        mutation: {
            onSuccess: async () => {
                await refetchList();
                setInfo("Turn on connection with.");
            },
            onError: (err) => setError(axiosError(err)),
        },
    });

    const { mutate: deleteConnection, isPending: isDeleting } = useApplicationConnectionsControllerDelete({
        mutation: {
            onSuccess: async () => {
                await refetchList();
                setInfo("Turn off connection with.");
            },
            onError: (err) => setError(axiosError(err)),
        },
    });
    
    const handleAdd = (idExternalProviders: string) => {
        createConnection({
            data: {
                idApplication,
                idExternalProviders
            }
        });
    };

    const handleDelete = (idExternalProviders: string) => {
        deleteConnection({
            idApplication,
            idExternalProviders,
        });
    };

    
    const connectionByProviderId = new Map(appConnections.map((c) => [c.externalProvider.idExternalProviders, c]));

    const items = providers.map((provider) => {
        const connection = connectionByProviderId.get(provider.idExternalProviders);
        return {
            idExternalProviders: provider.idExternalProviders,
            name: provider.name,
            description: provider.description,
            isUsed: connection ? true : false,
        };
    });


    return (
        <div className="row g-4 mb-5 pb-5">
            {items.map((item) => (
                <div className="col-12 col-md-6 col-xl-4" key={item.idExternalProviders}>
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body position-relative">
                            <div className="d-flex justify-content-between">
                                <div className="mb-4">
                                    <img src={`/img/icons/brands/${item.name.toLowerCase()}.png`} alt={`${item.name} logo`} height="45" />
                                </div>

                                {idApplication && <div className="col-3 text-end">
                                    {item.isUsed ? (
                                        isDeleting ? (
                                            <Spinner color="primary" />
                                        ) : (
                                            <button type="button" className="btn btn-icon text-danger" onClick={() => handleDelete(item.idExternalProviders)}>
                                                <img src="/img/sidebar/minus.png" alt="Delete" height="25" />
                                            </button>
                                        )
                                    ) : (
                                        isCreating ? (
                                            <Spinner color="primary" />
                                        ) : (
                                            <button type="button" className="btn btn-icon text-secondary" onClick={() => handleAdd(item.idExternalProviders)}>
                                                <img src="/img/sidebar/plus-sign.png" alt="Add" height="25" />
                                            </button>
                                        )
                                    )}
                                </div>}
                            </div>
                            <hr />

                            <h5 className="mb-2">{item.name}</h5>
                            <p className="text-muted mb-0">{item.description}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}