import { useApplicationsControllerFindAllTypes, useTenantsControllerFindAllApplications } from "@/api/generated";
import type { ApplicationType, ApplicationWithType } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateButton from "@/components/application/CreateButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { ApplicationList } from "@/components/application/ApplicationList";

export function Applications() {
    const currentTenant = useTenantStore.getState().tenant!;

    const { data: apps = [] as ApplicationWithType[], isLoading: loadApps, error: errApp } = useTenantsControllerFindAllApplications(currentTenant.idTenant);
    const { data: types = [] as ApplicationType[], isLoading: loadTypes, error: errType } = useApplicationsControllerFindAllTypes();

    useErrorToast(errApp);
    useErrorToast(errType);
    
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
                        <ApplicationList apps={apps}/>
                    </>
                )}   
            </div>
        </>
    )
}