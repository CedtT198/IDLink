import ApplicationLogo from "@/components/ui/ApplicationLogo";
import Warning from "@/components/ui/Warning";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

export function Application() {
    const { id } = useParams();
    
    useEffect(() => {
        // fetch app by id
    }, [id]);

    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div className="d-flex">
                    <div className="pt-2">
                        <ApplicationLogo name="My app" />
                    </div>
                    <div>
                        <h2 className="text-dark mb-1">Application name</h2>
                        <p className="text-muted">app type * Client ID:
                            <span className="badge bg-label-secondary mx-1">{id}</span>
                            <Link to="">
                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="" height={15} />
                            </Link>
                        </p>
                    </div>
                </div>
                {/* Update button */}
                <button className="btn btn-primary">Update</button>
                <div>
                    <button className="btn btn-secondary me-1">Cancel</button>
                    <button className="btn btn-primary ms-1">Valid update</button>
                </div>
                {/* <CreateApplicationButton/> */}
            </div>
            <p className="text-muted">Your application details and settings.</p>

            <div className="nav-align-top mb-4">
                <ul className="nav nav-tabs" role="tablist">
                    <li className="nav-item">
                        <button type="button" className="nav-link active rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-settings" aria-controls="navs-justified-settings" aria-selected="true">
                            Settings
                        </button>
                    </li>
                    <li className="nav-item">
                        <button type="button" className="nav-link rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-connections" aria-controls="navs-justified-connections" aria-selected="false">
                            Connections
                        </button>
                    </li>
                </ul>
                <hr className="my-0"/>
                <div className="tab-content">
                    {/* Settings */}
                    <div className="tab-pane fade show active" id="navs-justified-settings" role="tabpanel">
                        <div>
                            <div className="container row">
                                <div className="col-12 col-xl-5">
                                    <p className="fw-semibold">Basic information</p>
                                </div>
                                <div className="col-12 col-xl-7">
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="name">Name *
                                            <Link to="">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="ms-2" height={15} />
                                            </Link>
                                        </label>
                                        <input type="text" className="form-control" id="name" placeholder="" />   
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="name">Domain
                                            <Link to="">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="ms-2" height={15} />
                                            </Link>
                                        </label>
                                        <input type="text" className="form-control" id="name" placeholder="" disabled/>   
                                        <div id="redirectUrls" className="form-text">
                                            Lorem ipsum dolor, sit amet consectetur adipisicing elit.
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="name">Client ID
                                            <Link to="">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="ms-2" height={15} />
                                            </Link>
                                        </label>
                                        <input type="text" className="form-control" id="name" placeholder="" disabled/>   
                                        <div id="redirectUrls" className="form-text">
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Omnis eius culpa dolorum
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="name">Client Secret 
                                            <Link to="">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="ms-2" height={15} />
                                            </Link>
                                        </label>
                                        <input type="text" className="form-control" id="name" placeholder="" disabled/>   
                                        <div id="redirectUrls" className="form-text">
                                            Cannot ve seen anymore, if you don't remember your Client Secret, you need
                                            <Link to="" className="text-primary">to generate a new one.</Link>
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="basic-default-message">Description</label>
                                        <textarea id="basic-default-message" className="form-control" placeholder="Hi, Do you have a moment to talk Joe?"></textarea>
                                    </div>
                                </div>
                                <hr className="my-5" />
                                <div className="col-12 col-xl-5">
                                    <p className="fw-semibold">Application properties</p>
                                </div>
                                <div className="col-12 col-xl-7">
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="name">Application Type</label>
                                        <input type="text" className="form-control" id="name" placeholder="" />   
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="name">Logo</label>
                                        <div className="input-group input-group-merge">
                                            <span className="input-group-text" id="logo">https://</span>
                                            <input type="text" className="form-control" id="basic-url3" aria-describedby="logo" />
                                        </div>
                                        <div id="redirectUrls" className="form-text">
                                            The URL of the logo to display for the tenant, if none, only the initial letter of the tenant name will set. Recommended size is
                                            <span className="text-primary"> 150x150</span> .
                                        </div>
                                    </div>
                                </div>
                                <hr className="my-5" />
                                <div className="col-12 col-xl-5">
                                    <p className="fw-semibold">Application URIs</p>
                                </div>
                                <div className="col-12 col-xl-7">
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="redirectUrls">Redirect callback URLs</label>
                                        <input type="text" className="form-control" id="redirectUrls" placeholder="" />   
                                        <div id="redirectUrls" className="form-text">
                                            Add allowed callback URLs for redirecting users after login. Press Enter or Space after each URL. Placeholders are supported in the subdomain or domain name only. Invalid URLs and any URLs not included in this list are rejected.
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <hr className="my-5" />
                            <div className="bg-label-danger row p-3 mb-2 rounded">
                                <Warning text="Deleting this application is irreversible. And all your apps using this client ID will stop working instantly. "/>
                                <div className="col-12 col-xl-2">
                                    <button className="btn btn-danger">Delete</button>
                                </div>
                            </div>
                            <div className="bg-label-danger row p-3 rounded">
                                <Warning text="The previous Client Secret won't be valid anymore. You will need to update your code. "/>
                                <div className="col-12 col-xl-2">
                                    <button className="btn btn-danger">Rotate</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Connections */}
                    <div className="tab-pane fade" id="navs-justified-connections" role="tabpanel">
                        <div>
                            <div className="d-xl-flex p-1 rounded-3">
                                <div className="flex-shrink-0">
                                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/google.png" alt="google" className="me-3" height="30" />
                                </div>
                                <div className="flex-grow-1 row">
                                    <div className="col-9 mb-sm-0 mb-2">
                                        <h6 className="mb-0">Google</h6>
                                        <small className="text-muted">Calendar and contacts</small>
                                    </div>
                                    <div className="col-3 text-end">
                                        <div className="form-check form-switch">
                                            <input className="form-check-input float-end" type="checkbox" role="switch" />
                                        </div>
                                    </div>
                                </div>
                            </div><hr />
                            <div className="d-xl-flex p-1 rounded-3">
                                <div className="flex-shrink-0">
                                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/facebook.png" alt="google" className="me-3" height="30" />
                                </div>
                                <div className="flex-grow-1 row">
                                    <div className="col-9 mb-sm-0 mb-2">
                                        <h6 className="mb-0">Facebook</h6>
                                        <small className="text-muted">Calendar and contacts</small>
                                    </div>
                                    <div className="col-3 text-end">
                                        <div className="form-check form-switch">
                                            <input className="form-check-input float-end" type="checkbox" role="switch" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}