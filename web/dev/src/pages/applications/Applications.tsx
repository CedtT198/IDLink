import { useEffect, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { useApplicationsControllerFindAllTypes, useTenantsControllerFindAllApplications } from "@/api/generated";
import type { ApplicationType, ApplicationWithType } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateButton from "@/components/application/CreateButton";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { ApplicationList } from "@/components/application/ApplicationList";

export function Applications() {
    const currentTenant = useTenantStore((s) => s.tenant)!;

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("");

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(t);
    }, [search]);

    const { data: apps = [] as ApplicationWithType[], isLoading: loadApps, error: errApp } =
        useTenantsControllerFindAllApplications(
            currentTenant.idTenant,
            {
                search: debouncedSearch || undefined,
                idApplicationType: typeFilter || undefined,
            },
            { query: { placeholderData: keepPreviousData } }
        );
    const { data: types = [] as ApplicationType[], isLoading: loadTypes, error: errType } =
        useApplicationsControllerFindAllTypes();

    useErrorToast(errApp);
    useErrorToast(errType);

    if (loadApps || loadTypes) return <LoadingScreen />;

    const hasFilters = debouncedSearch.length > 0 || typeFilter !== "";
    const showFilterBar = apps.length > 0 || hasFilters || search.length > 0;

    return (
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Applications</h1>
                </div>
                <CreateButton />
            </div>
            <p className="text-muted">Setup a mobile, web or IoT application to use for authentication.</p>
            <hr />

            <div>
                {showFilterBar && (
                    <div className="d-flex mb-3">
                        <div className="input-group input-group-merge me-2">
                            <span className="input-group-text" id="basic-addon-search31">
                                <i className="bx bx-search"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by application name..."
                                aria-label="Search..."
                                aria-describedby="basic-addon-search31"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div>
                            <select
                                className="form-select"
                                aria-label="Filter by type"
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                            >
                                <option value="">All types</option>
                                {types.map((type) => (
                                    <option key={type.idApplicationType} value={type.idApplicationType}>
                                        {type.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}

                {apps.length === 0 ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No applications found.</p>
                        {!hasFilters && (
                            <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                        )}
                    </div>
                ) : (
                    <ApplicationList apps={apps} />
                )}
            </div>
        </>
    );
}