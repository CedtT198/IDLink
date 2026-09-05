import { useState } from "react";

interface EnvType {
    id: string;
    logo: string;
    name: string;
}

const envTypes: EnvType[] = [
    {
        id: 'dev',
        logo: 'path/to/logo1.png',
        name: 'Development',
    },
    {
        id: 'sta',
        logo: 'path/to/logo2.png',
        name: 'Staging',
    },
    {
        id: 'prod',
        logo: 'path/to/logo3.png',
        name: 'Production',
    },
];

export default function CreateTenantButton({className="btn btn-primary d-flex align-items-center"}) {
    const [selected, setSelected] = useState<string>('native');
    return(
        <>
            <div className="my-3">
                <button type="button" className={className} data-bs-toggle="modal" data-bs-target="#createTenantModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div className="">Create Tenant</div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createTenantModal" tabIndex={-1} aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header mb-0">
                                <div>
                                    <h5 className="modal-title mb-0" id="modalCenterTitle">Create tenant</h5>
                                    <p className="text-muted">Your tenant creation is limited depending on your <span className="text-primary">subscription.</span></p>
                                    <div className="alert alert-info">
                                        <p className="mb-0 fw-bold">What is a tenant ?</p>
                                        <p className="mb-0 ms-3">Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolor, reiciendis ducimus. At accusantium eveniet assumenda, nihil iusto exercitationem deleniti perspiciatis, temporibus laudantium praesentium molestias delectus fugit! Iure praesentium maiores vitae.</p>
                                    </div>
                                </div>
                            </div>
                            <hr />
                            <div className="modal-body mb-5">
                                <label htmlFor="name" className="form-label">Name*</label>
                                <div className="input-group input-group-merge mb-0">
                                    <input type="text" className="form-control" placeholder="tenant-" aria-label="Recipient's username" aria-describedby="tenantName"/>
                                    <span className="input-group-text" id="tenantName">.idlink.com</span>
                                </div>
                                <div className="form-text mb-4">Tenant name cannot contain spaces.</div>
                                <div className="mb-3">
                                    <label className="form-label">Environment *</label>
                                    <div className="d-xl-flex justify-content-between">
                                        {envTypes.map((type) => {
                                            const isSelected = selected === type.id;
                                            return (
                                            <div
                                                key={type.id}
                                                className={`p-1 mx-1 border rounded-3 text-center app-type-card mb-3 mb-xl-0 ${isSelected ? 'app-type-card-selected' : ''}`}
                                                onClick={() => setSelected(type.id)}
                                                role="radio"
                                                aria-checked={isSelected}
                                                tabIndex={0}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault();
                                                        setSelected(type.id);
                                                    }
                                                }}
                                            >
                                                <div className="d-flex m-0">
                                                    <img src={type.logo} alt="" height={12} className="mx-1" />
                                                    <p className="mx-1 my-0">{type.name}</p>
                                                </div>
                                            </div>
                                            );
                                        })}
                                    </div>
                                    <div className="form-text">Differentiate between development, staging and production environments. Higher rate limits are applied to public cloud tenants tagged as Production with a paid subscription.</div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
                                <button type="button" className="btn btn-primary">Save</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}