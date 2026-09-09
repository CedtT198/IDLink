import CreateTenantButton from "@/components/ui/buttons/CreateTenantButton";
import { Link } from "react-router-dom";

export function Tenants() {
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Tenants</h1>
                </div>
                <CreateTenantButton/>
            </div>
            <p className="text-muted">View and manage tenants associated with team-viinrhm Team.</p>
            <hr />
            <div>
                <div className="text-center mt-5 pt-5">
                    <p className="h1 mb-1">No tenants found.</p>
                    <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                </div>
                {/* Search */}
                <div className="d-flex mb-3">
                    <div className="input-group input-group-merge me-2">
                        <span className="input-group-text" id="basic-addon-search31">
                            <i className="bx bx-search"></i>
                        </span>
                        <input type="text" className="form-control" placeholder="Search ..." aria-label="Search..." aria-describedby="basic-addon-search31"/>
                    </div>
                </div>
                {/* List */}
                <div className="mb-5">Search tenants by name.</div>
                <div className="table-responsive text-nowrap">
                    <table className="table border rounded-3">
                        <thead className="bg-label-secondary">
                            <tr className="">
                                <th>Name</th>
                                <th>Environment</th>
                                <th>Created</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            <tr>
                                <td>
                                    <Link to="/dashboard/tenant/56e273yui32" className="text-primary fw-semibold d-block">tenant-name</Link>
                                </td>
                                <td>
                                    <span className="badge rounded-pill bg-label-danger">Development</span>
                                    <span className="badge rounded-pill bg-label-info">Staging</span>
                                    <span className="badge rounded-pill bg-label-success">Production</span>
                                </td>
                                <td>
                                    26/23/2023, 18:23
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
            </div>
        </>
    )
}