import { useEffect, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { useTenantsControllerFindAllUsers } from "@/api/generated";
import type { User } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import CreateButton from "@/components/users/CreateButton";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { UserList } from "@/components/users/UserList";

export function Users() {
    const currentTenant = useTenantStore((s) => s.tenant)!;

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(t);
    }, [search]);

    const { data: users = [] as User[], isLoading: loadUser, error: errUser } =
        useTenantsControllerFindAllUsers(
            currentTenant.idTenant,
            { search: debouncedSearch || undefined },
            { query: { placeholderData: keepPreviousData } }
        );
    useErrorToast(errUser);

    if (loadUser) return <LoadingScreen />;

    const hasSearch = debouncedSearch.length > 0;
    const showSearchBar = users.length > 0 || hasSearch || search.length > 0;

    return (
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Users</h1>
                </div>
                <CreateButton />
            </div>
            <p className="text-muted">Manage all tenant user identities by creating and provisioning users, resetting passwords, blocking and deleting accounts.</p>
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
                                placeholder="Search by name or first name..."
                                aria-label="Search..."
                                aria-describedby="basic-addon-search31"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {users.length === 0 ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No users found.</p>
                        {!hasSearch && (
                            <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                        )}
                    </div>
                ) : (
                    <UserList users={users} />
                )}
            </div>
        </>
    );
}