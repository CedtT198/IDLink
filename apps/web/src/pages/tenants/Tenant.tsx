import Warning from "@/components/ui/Warning";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

export function Tenant() {
    const { id } = useParams();
    
    useEffect(() => {
        // fetch tenant by id
    }, [id]);

    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Tenant setting</h1>
                </div>
            </div>
            <p className="text-muted mb-0">View and manage tenants.</p>
            <p>See
                <Link to="/dashboard/applications" className="text-primary"> applications </Link>
            in this tenant.</p>
            <hr className=""/>
            {/* Settings */}
            <div className="tab-pane fade show active" id="navs-justified-settings" role="tabpanel">
                <div>
                    <div className="container row">
                        <div className="col-12 col-xl-5">
                            <p className="fw-semibold">Basic information</p>
                        </div>
                        <div className="col-12 col-xl-7">
                            <div className="mb-3">
                                <label className="form-label" htmlFor="name">Name</label>
                                <input type="text" className="form-control" id="name" placeholder="tenant-name" disabled/>   
                            </div>
                            <div className="mb-3">
                                <label className="form-label" htmlFor="friendly_name">Friendly Name</label>
                                <input type="text" className="form-control" id="friendly_name" placeholder="Your organization name"/>   
                            </div>
                        </div>
                        <hr className="my-5" />
                        <div className="col-12 col-xl-5">
                            <p className="fw-semibold">Organization properties</p>
                        </div>
                        <div className="col-12 col-xl-7">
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
                        <hr className="my-5" />
                        <div className="col-12 col-xl-5">
                            <p className="fw-semibold">Envrionment</p>
                            <p className="text-muted">Lorem ipsum dolor sit, amet consectetur adipisicing elit. Laudantium, commodi blanditiis veritatis quae minus et, ipsa nulla incidunt illo neque nemo voluptate, impedit ipsum. Quas rem repudiandae asperiores! Fugit, animi!</p>
                        </div>
                        <div className="col-12 col-xl-7 mb-4">
                            <div>
                                <label htmlFor="env" className="form-label">Tag</label>
                                <select  id="env" className="form-control" disabled>
                                    <option selected>Development</option>
                                    <option>Staging</option>
                                    <option>Production</option>
                                </select>
                            </div>
                            <div id="redirectUrls" className="form-text">
                                <a href="">Change</a>
                            </div>
                        </div>
                        <div className="col-xl-10"></div>
                        <div className="col-xl-2">
                            <button className="btn btn-primary">Update</button>
                        </div>
                    </div>
                    <hr className="my-5" />
                    <div className="bg-label-danger row p-3 rounded">
                        <Warning text="Deleting this tenant is irreversible. And all your apps & roles inside this tenant will be instantly deleted as well."/>
                        <div className="col-12 col-xl-2">
                            <button className="btn btn-danger">Delete</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}