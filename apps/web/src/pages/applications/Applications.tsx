import { useApplicationsControllerFindAllTypes, useTenantsControllerFindAllApplications } from "@/api/generated";
import type { Application, ApplicationType } from "@/api/generated/models";
import { Copy } from "@/components/images/Copy";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateButton, { getAppTypePresentation } from "@/components/application/CreateButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { Link } from "react-router-dom";

export function Applications() {
    const currentTenant = useTenantStore.getState().tenant!;

    const { data: apps = [] as Application[], isLoading: loadApps, error: errApp } = useTenantsControllerFindAllApplications(currentTenant.idTenant);
    const { data: types = [] as ApplicationType[], isLoading: loadTypes, error: errType } = useApplicationsControllerFindAllTypes();

    const typeById = new Map(types?.map((t) => [t.idApplicationType, t]));

    useErrorToast(errApp);
    useErrorToast(errType);
    
    // if (true) return <LoadingScreen />;
    if (loadApps || loadTypes) return <LoadingScreen />;
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Applications</h1>
                </div>
                <CreateButton/>
            </div>
            <p className="text-muted">Setup a mobile, web or IoT application to use Auth0 for authentication.</p>
            <hr />

            <div>
                {(!apps || apps.length===0) ? (  
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No applications found.</p>
                        <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                    </div>
                ):(
                    <>
                        {/* Search */}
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
                                    {types.map((type) => {
                                        return (
                                            <option value={type.idApplicationType}>{type.name}</option>
                                        )
                                    })}
                                </select>
                            </div>
                        </div>
                        {/* List */}
                        <div className="table-responsive text-nowrap rounded">
                            <table className="table table-hover border rounded align-middle">
                                <thead className="bg-label-secondary">
                                    <tr className="">
                                        <th>Name</th>
                                        <th>ID</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody className="table-border-bottom-0">
                                    {apps.map((app) => {
                                        const t = typeById.get(app.idApplicationType);
                                        const typeImg = getAppTypePresentation(t!.name);
                                        return (
                                            <tr>
                                                <td className="d-flex align-items-center">
                                                    <div className="mx-1 bg-label-secondary p-2 rounded">
                                                        <img src={typeImg.img} alt={typeImg.alt} height={25} />
                                                    </div>
                                                    <div className="mx-1">
                                                        <Link to={`/dashboard/application/${app.idApplication}`} className="text-primary fw-semibold  d-block mb-0">{app.name}</Link>
                                                        <span className="text-muted m-0">{t?.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    Client ID: <span className="badge bg-label-secondary mx-2">{app.clientId}</span>
                                                    <Copy text={app.clientId}/>
                                                </td>
                                                <td className="text-end">
                                                    <Link to={`/dashboard/application/${app.idApplication}`}>
                                                        <img src='/img/sidebar/setting.png' alt="" className="" height={14} />
                                                    </Link>
                                                </td>
                                            </tr>
                                            )
                                        })
                                    }
                                </tbody>
                            </table>
                        </div>
                        <div className="text-center text-muted">
                            <span className="fw-bold">{apps.length}</span>
                            <span> record(s)</span>
                        </div>
                    </>
                )}   
            </div>
        </>
    )
}