import CreateApplicationButton from "@/components/ui/buttons/CreateApplicationButton";
import Warning from "@/components/ui/Warning";
import { Link } from "react-router-dom";

export function Applications() {
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Applications</h1>
                </div>
                <CreateApplicationButton/>
            </div>
            <p className="text-muted">Setup a mobile, web or IoT application to use Auth0 for authentication.</p>
            <hr />
            <div>
                <div className="text-center mt-5 pt-5">
                    <p className="h1 mb-1">No applications found.</p>
                    <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                </div>
                <div className="d-flex mb-3">
                    <div className="input-group input-group-merge me-2">
                        <span className="input-group-text" id="basic-addon-search31">
                            <i className="bx bx-search"></i>
                        </span>
                        <input type="text" className="form-control" placeholder="Search by application name..." aria-label="Search..." aria-describedby="basic-addon-search31"/>
                    </div>
                    <div className="">
                        <select className="form-select" id="exampleFormControlSelect1" aria-label="Default select example">
                            <option selected>Filter by  type</option>
                            <option>Filter by dwqdqtype</option>
                        </select>
                    </div>
                </div>
                <div className="mb-5">Search applications by these filters above.</div>
                <div className="table-responsive text-nowrap">
                    <table className="table border rounded-3">
                        <thead className="bg-label-secondary">
                            <tr className="">
                                <th>Name</th>
                                <th>ID</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            <tr>
                                <td>
                                    <Link to="/dashboard/application/56e273yui32" className="text-primary fw-semibold  d-block">App name</Link>
                                    <span className="text-muted m-0">type</span>
                                </td>
                                <td>
                                    Client ID: 
                                    <span className="badge bg-label-secondary mx-2">few-23f-3-f-ef23634262</span>
                                    <Link to="">
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="" height={15} />
                                    </Link>
                                </td>
                                <td>
                                    <Link to="">
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/setting.png' alt="" className="" height={14} />
                                    </Link>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div className="mt-3">
                    <button type="button" className="btn btn-primary" data-bs-toggle="modal" data-bs-target="#detailsAppModal">
                        Show app details after creation
                    </button>
    
                    {/* Modal */}
                    <div className="modal fade" id="detailsAppModal" tabIndex={-1} aria-hidden="true">
                        <div className="modal-dialog modal-dialog-centered" role="document">
                            <div className="modal-content">
                                <div className="modal-header mb-0">
                                    <div>
                                        <h5 className="modal-title mb-0" id="modalCenterTitle">Application details</h5>
                                        <p className="text-muted mb-0">Please read carefully this following pop up before closing.</p>
                                    </div>
                                </div>
                                <div className="modal-body">
                                    <div className="row mb-3 align-items-center">
                                        <label className="col-sm-2 col-form-label" htmlFor="applicationName">App name</label>
                                        <div className="col-sm-9">
                                            <input type="text" className="form-control" id="applicationName" placeholder="My App" disabled/>
                                        </div>
                                    </div>
                                    <div className="row mb-3 align-items-center">
                                        <label className="col-sm-2 col-form-label" htmlFor="clientId">Client ID</label>
                                        <div className="col-sm-9">
                                            <input type="text" className="form-control" id="clientId" placeholder="fewfe-23f32fy53vy-6445g26i" disabled/>
                                        </div>
                                        <div className="col-sm-1">
                                            <Link to="application">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="" height={15} />
                                            </Link>
                                        </div>
                                    </div>
                                    <div className="row mb-3 align-items-center">
                                        <label className="col-sm-2 col-form-label" htmlFor="clientSecret">Client secret</label>
                                        <div className="col-sm-9">
                                            <input type="text" className="form-control" id="clientSecret" placeholder="r3ry73r3278fh3fh387f3yf7832h3827fy32h78f3y8f3hf732yfh387fh387fh387fy3278f3hf8327fh3278fyh387fy3287f32y87f" disabled/>
                                        </div>
                                        <div className="col-sm-1">
                                            <Link to="">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="" height={15} />
                                            </Link>
                                        </div>
                                    </div>
                                    <div>
                                        <Warning text="This Client Secret is visible ONLY this time so make sure nobody sees it and keep it secret. Copy the Client ID as well."/>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}