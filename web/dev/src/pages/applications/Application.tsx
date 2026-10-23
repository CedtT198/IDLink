import { useState } from "react";
import { useApplicationsControllerFindAllTypes } from "@/api/generated";
import type { ApplicationType } from "@/api/generated/models";
import { Copy } from "@/components/ui/buttons/Copy";
import { useErrorToast } from "@/components/providers/ToastProvider";
import ApplicationLogo from "@/components/ui/ApplicationLogo";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";
import { useParams } from "react-router-dom";
import { SettingsTab } from "../../components/application/SettingsTab";
import { useApplicationSettingsForm } from "../../components/application/useApplicationSettingsForm";
import { RolesTab } from "@/components/application/RolesTab";
import { ConnectionsTab } from "@/components/application/ConnectionsTab";
// import { Overview } from "@/components/application/overview/Overview";
import { ErrorPage } from "../ErrorPage";
import DangerZone from "@/components/ui/DangerZone";
import DeleteButton from "@/components/application/DeleteButton";
import "@/components/others/modern-tabs.css";

type TabId = "overview" | "settings" | "connections" | "roles";

const TABS: { id: TabId; label: string; icon: string }[] = [
    // { id: "overview", label: "Overview", icon: "bx-grid-alt" },
    { id: "settings", label: "Settings", icon: "bx-cog" },
    { id: "connections", label: "Connections", icon: "bx-plug" },
    { id: "roles", label: "Roles", icon: "bx-shield-quarter" },
];

export function Application() {
    // get app types
    const { data: types = [] as ApplicationType[], isLoading: loadTypes, error: errType } = useApplicationsControllerFindAllTypes();
    useErrorToast(errType);

    const typeById = new Map(types?.map((t) => [t.idApplicationType, t]));

    // find application by ID
    const { id: idApp } = useParams();
    const { app, loadApp, updating, onUpdate, register, handleSubmit, control, submit } = useApplicationSettingsForm(idApp);

    // Onglet actif, piloté par React (source de vérité unique, sans data-bs-toggle)
    // const [activeTab, setActiveTab] = useState<TabId>("overview");
    const [activeTab, setActiveTab] = useState<TabId>("settings");
    const isSettingsTab = activeTab === "settings";

    // Pendant l'édition, on ne peut pas quitter Settings sans Cancel ou Save
    const selectTab = (id: TabId) => {
        if (updating && id !== "settings") return;
        setActiveTab(id);
    };

    const paneClass = (id: TabId) => `tab-pane mt-4 ${activeTab === id ? "show active" : ""}`;

    if (loadApp || loadTypes) return <LoadingScreen />;
    if (!app) {
        return (
            <ErrorPage
                code="404"
                title="The ressource doesn't exist"
                message="Sorry, we couldn't find the resources you're looking for. Please make sure the application ID is correct."
            />
        );
    }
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
                {/* Update / Cancel / Save : uniquement sur l'onglet Settings */}
                {isSettingsTab && !updating && (
                    <button type="button" className="btn btn-primary" onClick={onUpdate}>Update</button>
                )}
                {isSettingsTab && updating && (
                    <div>
                        <button type="button" className="btn btn-secondary me-1" onClick={onUpdate}>Cancel</button>
                        <button className="btn btn-primary ms-1" type="submit">Save changes</button>
                    </div>
                )}
            </div>
            <p className="text-muted">Your application details and settings.</p>

            <div className="mb-4">
                <ul className="nav modern-tabs" role="tablist">
                    {TABS.map((tab) => {
                        const active = activeTab === tab.id;
                        const locked = updating && !active;
                        return (
                            <li key={tab.id} className="nav-item" role="presentation">
                                <button
                                    type="button"
                                    className={`nav-link ${active ? "active" : ""}`}
                                    role="tab"
                                    aria-selected={active}
                                    aria-controls={`navs-justified-${tab.id}`}
                                    disabled={locked}
                                    title={locked ? "Cancel or save your changes first" : undefined}
                                    onClick={() => selectTab(tab.id)}
                                >
                                    <i className={`bx ${tab.icon}`} />
                                    {tab.label}
                                </button>
                            </li>
                        );
                    })}
                </ul>

                <div className="tab-content p-0">
                    {/* Overview */}
                    {/* <div className={paneClass("overview")} id="navs-justified-overview" role="tabpanel">
                        <Overview app={app} onOpenSettings={() => selectTab("settings")} />
                    </div> */}
                    {/* Settings */}
                    <div className={paneClass("settings")} id="navs-justified-settings" role="tabpanel">
                        <SettingsTab app={app} typeById={typeById} register={register} control={control} updating={updating} />
                        <DangerZone
                            entity="application"
                            deleteAction={<DeleteButton id={app.idApplication} name={app.name} />}
                        />
                    </div>
                    {/* Connections */}
                    <div className={paneClass("connections")} id="navs-justified-connections" role="tabpanel">
                        <ConnectionsTab idApplication={idApp}/>
                    </div>
                    {/* Roles */}
                    <div className={paneClass("roles")} id="navs-justified-roles" role="tabpanel">
                        <RolesTab app={app}/>
                    </div>
                </div>
            </div>
        </form>
    )
}