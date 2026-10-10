import type { TenantWithEnvironment } from "@/api/generated/models";
import { useTenantsControllerFindAllDevTenants } from "@/api/generated/tenants/tenants";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateButton from "@/components/tenants/CreateButton";
import { TenantList } from "@/components/tenants/TenantList";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";
import { useAuthStore } from "@/store/auth-store";
import { keepPreviousData } from "@tanstack/react-query";
import { useState, useEffect } from "react";

export function Tenants({ firstTime }: { firstTime?: boolean }) {
    const currentUser = useAuthStore.getState().user!;
    
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    
    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(t);
    }, [search]);

    const { data: tenants = [] as TenantWithEnvironment[], isLoading: loadTenant, error: errTenant } =
        useTenantsControllerFindAllDevTenants(
            currentUser.id,
            { search: debouncedSearch || undefined },
            { query: { placeholderData: keepPreviousData } }
        );
    useErrorToast(errTenant);

    if (loadTenant) return <LoadingScreen />;

    const hasSearch = debouncedSearch.length > 0;
    const showSearchBar = tenants.length > 0 || hasSearch || search.length > 0;
    
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Tenants</h1>
                </div>
                <CreateButton firstTime={firstTime} />
            </div>
            <p className="text-muted">View and manage tenants associated with your Team.</p>
            <hr />

            <div>
                {showSearchBar && (
                    <div className="d-flex my-3">
                        <div className="input-group input-group-merge me-2">
                            <span className="input-group-text" id="basic-addon-search31">
                                <i className="bx bx-search"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by name..."
                                aria-label="Search..."
                                aria-describedby="basic-addon-search31"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {tenants.length === 0 ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No tenants found.</p>
                        {!hasSearch && (
                            <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                        )}
                    </div>
                ) : (
                    <TenantList tenants={tenants} />
                )}
            </div>
        </>
    )
}