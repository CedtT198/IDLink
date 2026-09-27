import type { ExternalProvider } from "@/pages/authentication/ExternalProviders";

interface Props {
    connections: ExternalProvider[]
}

export function ProviderList({connections}: Props) {
    return (
        <div className="row g-4 mb-5 pb-5">
            {connections.map((item) => (
                <div className="col-12 col-md-6 col-xl-4" key={item.idExternalProviders}>
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body position-relative">
                            <div className="mb-4">
                                <img src={`/img/icons/brands/${item.name.toLowerCase()}.png`} alt={`${item.name} logo`} height="45"/>
                            </div>
                            <hr />

                            <h5 className="mb-2">{item.name}</h5>
                            <p className="text-muted mb-0">{item.description}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}