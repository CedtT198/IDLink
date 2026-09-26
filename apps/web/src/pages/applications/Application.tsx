import { useApplicationsControllerFindAllTypes } from "@/api/generated";
import type { ApplicationType } from "@/api/generated/models";
import { Copy } from "@/components/images/Copy";
import { useErrorToast } from "@/components/providers/ToastProvider";
import ApplicationLogo from "@/components/ui/ApplicationLogo";
import RotateTokenButton from "@/components/application/RotateTokenButton";
import LoadingScreen from "@/components/ui/LoadingScreen";
import Warning from "@/components/ui/Warning";
import { useParams } from "react-router-dom";
import { SettingsTab } from "../../components/application/SettingsTab";
import { useApplicationSettingsForm } from "../../components/application/useApplicationSettingsForm";
import { RolesTab } from "@/components/application/RolesTab";
import { ConnectionsTab } from "@/components/application/ConnectionsTab";
import DeleteButton from "@/components/application/DeleteButton";
import { ErrorPage } from "../ErrorPage";

export function Application() {
    // get app types
    const { data: types = [] as ApplicationType[], isLoading: loadTypes, error: errType } = useApplicationsControllerFindAllTypes();
    useErrorToast(errType);

    const typeById = new Map(types?.map((t) => [t.idApplicationType, t]));

    // find tenant by ID
    const { id: idApp } = useParams();
    const { app, loadApp, updating, onUpdate, register, handleSubmit, control, submit } = useApplicationSettingsForm(idApp);
    
    if (!app) {
        return (
            <ErrorPage
                code="404"
                title="The ressource doesn't exist"
                message="Sorry, we couldn't find the resources you're looking for. Please make sure the application ID is correct."
            />
        );
    }
    if (loadApp || loadTypes) return <LoadingScreen />;
    return(
        <form  onSubmit={handleSubmit(submit)}>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div className="d-flex">
                    <div className="pt-2">
                        <ApplicationLogo name={app.name}/>
                    </div>
                    <div>
                        <h2 className="text-dark mb-1">{app.name}</h2>
                        <p className="text-muted">{typeById.get(app.idApplicationType)?.name} • Client ID:
                            <span className="badge bg-label-secondary mx-1">{app.clientId}</span>
                            <Copy text={app.clientId}/>
                        </p>
                    </div>
                </div>
                {/* Update button */}
                {!updating && <button className="btn btn-primary" onClick={onUpdate}>Update</button>}
                {updating && 
                    <div>
                        <button className="btn btn-secondary me-1" onClick={onUpdate}>Cancel</button>
                        <button className="btn btn-primary ms-1" type="submit">Save changes</button>
                    </div>
                }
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
                    <li className="nav-item">
                        <button type="button" className="nav-link rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-roles" aria-controls="navs-justified-roles" aria-selected="false">
                            Roles
                        </button>
                    </li>
                </ul>

                <hr className="my-0"/>

                <div className="tab-content mt-3 p-0">
                    {/* Settings */}
                    <div className="tab-pane fade show active mt-4" id="navs-justified-settings" role="tabpanel">
                        <SettingsTab app={app} typeById={typeById} register={register} control={control} updating={updating} />
                    </div>
                    {/* Connections */}
                    <div className="tab-pane fade mt-4" id="navs-justified-connections" role="tabpanel">
                        <ConnectionsTab/>
                    </div>
                    {/* Roles */}
                    <div className="tab-pane face mt-4" id="navs-justified-roles" role="tabpanel">
                        <RolesTab app={app}/>
                    </div>
                </div>
            </div>
            
            {/* Danger zone */}
            <div>
                <div className="bg-label-danger row mb-2 rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Delete the app" text="Warning! Deleting this application is irreversible. And all your apps using this client ID will stop working instantly. "/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <DeleteButton id={app.idApplication} name={app.name}/>
                    </div>
                </div>
                {/* <div className="bg-label-danger row rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Generate new token" text="Be aware! The previous Client Secret won't be valid anymore. You will need to update your code. "/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <RotateTokenButton id={app.idApplication} name={app.name}/>
                    </div>
                </div> */}
            </div>
        </form>
    )
}