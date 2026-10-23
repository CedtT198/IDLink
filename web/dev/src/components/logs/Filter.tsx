import { useState } from "react";
import type { LogsControllerFindAllParams } from "@/api/generated/models";

interface FilterProps {
    currentFilters: LogsControllerFindAllParams;
    onApply: (filters: Partial<LogsControllerFindAllParams>) => void;
}

export function Filter({ currentFilters, onApply }: FilterProps) {
    const [draftFilters, setDraftFilters] = useState<Partial<LogsControllerFindAllParams>>(currentFilters);

    // console.log('FROM FILTER');
    // console.log(draftFilters.page);
    // console.log(draftFilters.limit);
    // console.log(draftFilters);
    
    const handleApply = () => {
        onApply(draftFilters);
    };
    
    return (
        <>
            <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#filterLogModal">
                <div className="me-2 pb-1">
                    <i className="bx bx-filter" />
                </div>
                <div>More filters</div>
            </button>

            <div className="modal fade" id="filterLogModal" tabIndex={-1} aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header mb-0">
                            <div>
                                <h5 className="modal-title mb-0" id="modalCenterTitle">Advanced filter</h5>
                                <p className="text-muted mb-0">Select the right application cause the working of idlink depends on that.</p>
                            </div>
                        </div>
                        <div className="modal-body mb-5">
                            <div className="mb-3">
                                <label htmlFor="name" className="form-label">Description</label>
                                <input
                                    type="text"
                                    id="name"
                                    className="form-control"
                                    placeholder="My application"
                                    defaultValue={currentFilters.search ?? ""}
                                    onChange={(e) => setDraftFilters((d) => ({ ...d, search: e.target.value || undefined }))}
                                />
                            </div>
                            <div className="mb-3">
                                <label htmlFor="status" className="form-label">Status</label>
                                <select
                                    id="status"
                                    className="form-control"
                                    defaultValue={currentFilters.status ?? ""}
                                    onChange={(e) => setDraftFilters((d) => ({ ...d, status: (e.target.value || undefined) as LogsControllerFindAllParams["status"] }))}
                                >
                                    <option value="">Status</option>
                                    <option value="SUCCESS">Success</option>
                                    <option value="FAILURE">Failure</option>
                                    <option value="PENDING">Pending</option>
                                </select>
                            </div>
                            <div className="mb-3">
                                <label htmlFor="application" className="form-label">Applications</label>
                                <select
                                    id="application"
                                    className="form-control"
                                    defaultValue={currentFilters.idApplication ?? ""}
                                    onChange={(e) => setDraftFilters((d) => ({ ...d, idApplication: e.target.value || undefined }))}
                                >
                                    <option value="">Application</option>
                                    {/* TODO: mapper la liste réelle des applications */}
                                </select>
                            </div>
                            <div className="row mb-3">
                                <div className="col-12 col-xl-6">
                                    <label htmlFor="start_date" className="form-label">Start date</label>
                                    <input
                                        type="date"
                                        id="start_date"
                                        className="form-control"
                                        onChange={(e) => setDraftFilters((d) => ({ ...d, startDate: e.target.value ? new Date(e.target.value).toISOString() : undefined }))}
                                    />
                                </div>
                                <div className="col-12 col-xl-6">
                                    <label htmlFor="end_date" className="form-label">End date</label>
                                    <input
                                        type="date"
                                        id="end_date"
                                        className="form-control"
                                        onChange={(e) => setDraftFilters((d) => ({ ...d, endDate: e.target.value ? new Date(e.target.value).toISOString() : undefined }))}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-dark" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" className="btn btn-primary" data-bs-dismiss="modal" onClick={handleApply}>
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}