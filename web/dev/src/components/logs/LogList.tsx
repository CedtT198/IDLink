import { useState } from "react";
import type { Log } from "@/api/generated/models";
import { timeAgo } from "@/util/timeAgo";

interface ListProps {
    logs: Log[];
    meta?: { page: number; limit: number; total: number; totalPages: number };
    onPageChange: (page: number) => void;
}

const STATUS_CLASS: Record<string, string> = {
    SUCCESS: "term-ok",
    FAILURE: "term-fail",
    PENDING: "term-warn",
};

const STATUS_ICON: Record<string, string> = {
    SUCCESS: "✔",
    FAILURE: "✖",
    PENDING: "…",
};

const pad = (n: number) => String(n).padStart(2, "0");

/** 2026-10-09 12:24:34 (heure locale) */
function formatDate(date: string): string {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return date;
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function StatusLabel({ status }: { status: string }) {
    return (
        <span className={STATUS_CLASS[status] ?? "term-dim"}>
            {STATUS_ICON[status] ?? "•"} {status}
        </span>
    );
}

function Field({ name, children }: { name: string; children: React.ReactNode }) {
    return (
        <>
            <dt>{name}</dt>
            <dd>{children ?? "—"}</dd>
        </>
    );
}

export function LogList({ logs, meta, onPageChange }: ListProps) {
    const [selectedLog, setSelectedLog] = useState<Log | null>(null);

    if (logs.length === 0) return null;

    const buildPageNumbers = (): number[] => {
        if (!meta) return [];
        const { page, totalPages } = meta;
        const window = 2;
        const start = Math.max(1, page - window);
        const end = Math.min(totalPages, page + window);

        const pages: number[] = [];
        for (let i = start; i <= end; i++) pages.push(i);
        return pages;
    };

    return (
        <>
            {/* En-tête de colonnes */}
            <div className="term-head" aria-hidden="true">
                <span>Date</span>
                <span>Status</span>
                <span>Type</span>
                <span>Description</span>
                <span>App</span>
                <span>Occured</span>
            </div>

            {/* Lignes de logs : chaque ligne ouvre le panneau de détail */}
            <div role="list">
                {logs.map((log) => (
                    <button
                        key={log.idLog}
                        type="button"
                        role="listitem"
                        className="term-row"
                        onClick={() => setSelectedLog(log)}
                        data-bs-toggle="offcanvas"
                        data-bs-target="#offcanvasBoth"
                        aria-controls="offcanvasBoth"
                    >
                        <span className="term-cell term-dim">{formatDate(log.creationDate)}</span>
                        <span className="term-cell">
                            <StatusLabel status={log.status} />
                        </span>
                        <span className="term-cell" title={log.type}>{log.type}</span>
                        <span className="term-cell term-cell--desc" title={log.description}>
                            {log.description}
                        </span>
                        <span className="term-cell term-app" title={log.idApplication ?? undefined}>
                            {log.idApplication ? log.idApplication.slice(0, 8) : "—"}
                        </span>
                        <span className="term-cell term-dim">{timeAgo(log.creationDate)}</span>
                    </button>
                ))}
            </div>

            {/* Pied : pagination */}
            {meta && (
                <div className="term-footer">
                    <span className="term-dim">
                        -- <span className="term-ok">{meta.total}</span> record(s) · page {meta.page}/{meta.totalPages} --
                    </span>

                    <nav className="term-pager" aria-label="Pagination">
                        <button type="button" className="term-btn" aria-label="First page" disabled={meta.page === 1} onClick={() => onPageChange(1)}>«</button>
                        <button type="button" className="term-btn" aria-label="Previous page" disabled={meta.page === 1} onClick={() => onPageChange(meta.page - 1)}>‹</button>
                        {buildPageNumbers().map((p) => (
                            <button
                                key={p}
                                type="button"
                                className={`term-btn ${p === meta.page ? "term-btn--active" : ""}`}
                                aria-current={p === meta.page ? "page" : undefined}
                                onClick={() => onPageChange(p)}
                            >
                                {p}
                            </button>
                        ))}
                        <button type="button" className="term-btn" aria-label="Next page" disabled={meta.page === meta.totalPages} onClick={() => onPageChange(meta.page + 1)}>›</button>
                        <button type="button" className="term-btn" aria-label="Last page" disabled={meta.page === meta.totalPages} onClick={() => onPageChange(meta.totalPages)}>»</button>
                    </nav>

                    <span className="term-dim d-none d-lg-inline">/ search · r refresh · ←/→ page</span>
                </div>
            )}

            {/* Panneau de détail */}
            <div
                className="offcanvas offcanvas-end term-offcanvas"
                data-bs-scroll="true"
                tabIndex={-1}
                id="offcanvasBoth"
                aria-labelledby="offcanvasBothLabel"
            >
                <div className="term-titlebar">
                    <p id="offcanvasBothLabel" className="term-title">log-details</p>
                    <button type="button" className="term-btn" data-bs-dismiss="offcanvas" aria-label="Close">
                        esc
                    </button>
                </div>

                <div className="offcanvas-body">
                    {selectedLog && (
                        <>
                            <p className="term-line">
                                <span className="term-ps1">admin@idlink</span>
                                <span className="term-dim">:</span>
                                <span className="term-path">~/logs</span>
                                <span> $ inspect </span>
                                <span className="term-app">{selectedLog.idLog}</span>
                            </p>

                            <dl className="term-kv">
                                <Field name="date">{formatDate(selectedLog.creationDate)}</Field>
                                <Field name="status"><StatusLabel status={selectedLog.status} /></Field>
                                <Field name="type">{selectedLog.type}</Field>
                                <Field name="description">{selectedLog.description}</Field>
                                <Field name="entity.type">{selectedLog.entityType}</Field>
                                <Field name="entity.id">{selectedLog.entityId}</Field>
                                <Field name="actor.type">{selectedLog.actorType}</Field>
                                <Field name="actor.id">{selectedLog.actorId}</Field>
                                <Field name="tenant.id">{selectedLog.idTenant}</Field>
                                <Field name="application.id">{selectedLog.idApplication}</Field>
                                <Field name="ip_address">{selectedLog.ipAddress}</Field>
                            </dl>

                            {selectedLog.metadata && (
                                <>
                                    <p className="term-line">
                                        <span className="term-ps1">$</span> jq .metadata
                                    </p>
                                    <pre className="term-json">
                                        {JSON.stringify(selectedLog.metadata, null, 2)}
                                    </pre>
                                </>
                            )}

                            <p className="term-line mt-3">
                                <span className="term-ps1">$</span>
                                <span className="term-cursor" />
                            </p>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}