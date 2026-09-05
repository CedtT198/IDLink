import { useState } from "react";
import { TextDivider } from "../TextDivider";

interface AppType {
    id: string;
    logo: string;
    name: string;
    description: string;
}

const appTypes: AppType[] = [
    {
        id: 'native',
        logo: 'path/to/logo1.png',
        name: 'Native',
        description: 'Mobile, desktop, CLI and smart device apps running natively. e.g.: i',
    },
    {
        id: 'spa',
        logo: 'path/to/logo2.png',
        name: 'Single Page App',
        description: 'JavaScript front-end apps that run in the browser. e.g.: React, Vue, Angular',
    },
    {
        id: 'web',
        logo: 'path/to/logo3.png',
        name: 'Web App',
        description: 'Traditional web apps that run on a server. e.g.: PHP, Express, Django',
    },
];

export default function CreateApplicationButton() {
    const [selected, setSelected] = useState<string>('native');
    return(
        <>
            <div className="my-3">
                <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#createAppModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div>
                        Create application
                    </div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createAppModal" tabIndex={-1} aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header mb-0">
                                <div>
                                    <h5 className="modal-title mb-0" id="modalCenterTitle">Create application</h5>
                                    <p className="text-muted mb-0">Select the right application cause the working of idlink depends on that.</p>
                                </div>
                            </div>
                            <div className="modal-body mb-5">
                                <div className="mb-3">
                                    <label htmlFor="name" className="form-label">Name *</label>
                                    <input type="text" id="name" className="form-control" placeholder="My application"/>
                                    <div className="form-text">You can always change it in your app settings</div>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="domain" className="form-label">Domain *</label>
                                    <input type="text" id="domain" className="form-control" placeholder="my.application.dwqf32r23.idlink.com"/>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="redirectUrls" className="form-label">Redirect urls *</label>
                                    <input type="text" id="redirectUrls" className="form-control" placeholder=""/>
                                    <div className="form-text">Make it separated by comma</div>
                                </div>
                                {/* <div className="mb-3">
                                    <label htmlFor="description" className="form-label">Description</label>
                                    <textarea id="description" className="form-control" placeholder="Describe your application in a few words"/>
                                </div> */}
                                <div>
                                    <div className="mb-1">Choose the application type</div>
                                    <div className="d-xl-flex justify-content-between">
                                        {appTypes.map((type) => {
                                            const isSelected = selected === type.id;
                                            return (
                                            <div
                                                key={type.id}
                                                className={`p-3 mx-1 border rounded-3 text-center app-type-card mb-3 ${isSelected ? 'app-type-card-selected' : ''}`}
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
                                                <div>
                                                    <img src={type.logo} alt={type.name} height={32} />
                                                </div>
                                                <div className="fw-semibold mt-2">{type.name}</div>
                                                <TextDivider />
                                                <div className="text-muted small">{type.description}</div>
                                            </div>
                                            );
                                        })}
                                    </div>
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