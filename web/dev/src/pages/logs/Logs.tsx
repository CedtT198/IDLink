import { useCallback, useEffect, useRef, useState } from "react";
import { useLogsControllerFindAllByActor } from "@/api/generated";
import type { LogsControllerFindAllParams } from "@/api/generated/models";
import { useErrorToast } from "@/components/providers/ToastProvider";
import { Filter } from "@/components/logs/Filter";
import { LogList } from "@/components/logs/LogList";
import { useTenantStore } from "@/store/tenant-store";
import "@/components/logs/logs.css";

export function Logs() {
    const currentTenant = useTenantStore.getState().tenant!;

    const [filters, setFilters] = useState<Omit<LogsControllerFindAllParams, "idTenant">>({ page: 1, limit: 10 });
    const [searchInput, setSearchInput] = useState("");
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setFilters((prev) => ({ ...prev, search: searchInput || undefined, page: 1 }));
        }, 400);
        return () => clearTimeout(timeout);
    }, [searchInput]);

    const { data, isLoading: loadLog, isFetching, error: errLog, refetch } = useLogsControllerFindAllByActor(
        { ...filters, idTenant: currentTenant.idTenant! },
        {
            query: {
                enabled: !!currentTenant.idTenant,
                placeholderData: (prev) => prev,
            },
        }
    );
    useErrorToast(errLog);

    const logs = data?.items ?? [];
    const meta = data?.meta;
    const logListMeta = meta
        ? {
              page: meta.page ?? filters.page ?? 1,
              limit: meta.limit ?? filters.limit ?? 10,
              total: meta.total ?? 0,
              totalPages: meta.totalPages ?? 0,
          }
        : undefined;

    const applyAdvancedFilters = (partial: Partial<LogsControllerFindAllParams>) => {
        setFilters((prev) => ({ ...prev, ...partial, page: 1 }));
    };

    const handlePageChange = useCallback((newPage: number) => {
        setFilters((prev) => ({ ...prev, page: newPage }));
    }, []);

    // Raccourcis clavier : "/" recherche, "r" rafraîchir, ← → pagination, Échap quitte le champ
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;

            const target = e.target as HTMLElement;
            const typing =
                target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.tagName === "SELECT" ||
                target.isContentEditable;

            if (typing) {
                if (e.key === "Escape") target.blur();
                return;
            }
            // Ne pas interférer avec le panneau de détail ou une modale ouverte
            if (document.querySelector(".offcanvas.show, .modal.show")) return;

            switch (e.key) {
                case "/":
                    e.preventDefault();
                    searchRef.current?.focus();
                    break;
                case "r":
                    refetch();
                    break;
                case "ArrowLeft":
                    if (meta?.page !== undefined && meta.page > 1) handlePageChange(meta.page - 1);
                    break;
                case "ArrowRight":
                    if (meta?.page !== undefined && meta?.totalPages !== undefined && meta.page < meta.totalPages) {
                        handlePageChange(meta.page + 1);
                    }
                    break;
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [meta, refetch, handlePageChange]);

    return (
        <>
            <div className="d-xl-flex justify-content-between align-items-center mb-1">
                <h1 className="text-dark mb-0">Logs</h1>
                
                <div className="my-3 my-xl-0">
                    <Filter currentFilters={{ ...filters, idTenant: currentTenant.idTenant! }} onApply={applyAdvancedFilters} />
                </div>
            </div>
            <p>Storage of log data of both actions taken in the dashboard by the administrators, as well as authentications made by your users.</p>
            <hr />

            <div className="term">
                <div className="term-titlebar">
                    <span className="term-dot term-dot--red" />
                    <span className="term-dot term-dot--yellow" />
                    <span className="term-dot term-dot--green" />
                    <p className="term-title">admin@idlink: ~/logs</p>
                </div>

                <div className="term-body">
                    <div className="term-toolbar">
                        <label className="term-prompt flex-grow-1 mb-0">
                            <span className="term-ps1">admin@idlink</span>
                            <span className="term-dim">:</span>
                            <span className="term-path">~/logs</span>
                            <span>$</span>
                            <span>grep -i</span>
                            <input
                                ref={searchRef}
                                type="text"
                                className="term-input"
                                placeholder="description..."
                                aria-label="Search logs by description"
                                autoComplete="off"
                                spellCheck={false}
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                            />
                        </label>
                        <button
                            type="button"
                            className="term-btn"
                            onClick={() => refetch()}
                            disabled={isFetching}
                        >
                            {isFetching ? "fetching…" : "↻ refresh"}
                        </button>
                    </div>

                    {loadLog ? (
                        <p className="term-line term-dim">
                            fetching logs
                            <span className="term-cursor" />
                        </p>
                    ) : logs.length === 0 && !isFetching ? (
                        <p className="term-line">
                            <span className="term-warn">grep: no logs found.</span>
                            <span className="term-cursor" />
                        </p>
                    ) : (
                        <LogList logs={logs} meta={logListMeta} onPageChange={handlePageChange} />
                    )}
                </div>
            </div>
        </>
    );
}