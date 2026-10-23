import { useExternalProviderControllerFindAll } from "@/api/generated/external-providers/external-providers";
import type { ExternalProvider } from "@/api/generated/models";
import { ProviderList } from "@/components/authentication/ProviderList";
import { useErrorToast } from "@/components/providers/ToastProvider";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";
import { keepPreviousData } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export function ExternalProviders() {
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(t);
    }, [search]);

    const { data: providers = [] as ExternalProvider[], isLoading, error } =
        useExternalProviderControllerFindAll(
            { search: debouncedSearch || undefined },
            { query: { placeholderData: keepPreviousData } }
        );
    useErrorToast(error);

    if (isLoading) return <LoadingScreen />;

    const hasSearch = debouncedSearch.length > 0;
    const showSearchBar = providers.length > 0 || hasSearch || search.length > 0;

    return (
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">External providers</h1>
                </div>
            </div>

            <p className="text-muted">
                See all the connection provider to let the user login with it in your applications.
                You can enable or disable them in your
                <Link to="/dashboard/applications" className="text-primary"> Application/Connections</Link>.
            </p>
            <hr />


            <div>
                {showSearchBar && (
                <div className="d-flex mb-4">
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

                {providers.length === 0 ? (
                    <div className="text-center mt-5 pt-5">
                        <p className="h1 mb-1">No providers found.</p>
                        {!hasSearch && (
                            <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                        )}
                    </div>
                ) : (
                <ProviderList providers={providers} idApplication=""/>
                )}
            </div>
        </>
    );
}