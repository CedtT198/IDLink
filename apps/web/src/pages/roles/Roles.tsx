import { useRolesControllerFindAllRolesInTenant } from "@/api/generated";
import type { Role } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateRoleButton from "@/components/roles/CreateButton";
import { RoleList } from "@/components/roles/RoleList";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { useEffect, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";

export function Roles() {
    const currentTenant = useTenantStore((s) => s.tenant)!;

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(t);
    }, [search]);

    const { data: roles = [] as Role[], isLoading: loadRole, error: errRole } =
        useRolesControllerFindAllRolesInTenant(
            currentTenant.idTenant,
            { search: debouncedSearch || undefined },
            { query: { placeholderData: keepPreviousData } }
        );
    useErrorToast(errRole);
    
    if (loadRole) return <LoadingScreen />;

    const hasSearch = debouncedSearch.length > 0;
    const showSearchBar = roles.length > 0 || hasSearch || search.length > 0;

    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Roles</h1>
                </div>
                <CreateRoleButton/>
            </div>
            <p className="text-muted">Create and manage Roles for your applications. Roles will contain soon <span className="text-primary">collections of Permissions</span> and can be assigned to Users.</p>
            <hr />
            
            <div>
                {showSearchBar && (
                    <div className="d-flex mb-5">
                        <div className="input-group input-group-merge">
                            <span className="input-group-text" id="basic-addon-search31">
                                <i className="bx bx-search"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by role name..."
                                aria-label="Search..."
                                aria-describedby="basic-addon-search31"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {roles.length === 0 ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No roles found.</p>
                        {!hasSearch && (
                            <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                        )}
                    </div>
                ) : (
                    <RoleList roles={roles} />
                )}
            </div>
        </>
    )
}