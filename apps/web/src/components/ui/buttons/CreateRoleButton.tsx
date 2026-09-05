export default function CreateRoleButton() {
    return(
        <>
            <div className="my-3">
                <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#createRoleModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div>
                        Create role
                    </div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createRoleModal" tabIndex={-1} aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header mb-0">
                                <div>
                                    <h5 className="modal-title mb-0" id="modalCenterTitle">Create role</h5>
                                    {/* <p className="text-muted mb-0">Select the right application cause the working of idlink depends on that.</p> */}
                                </div>
                            </div>
                            <div className="modal-body mb-4">
                                <div className="mb-3">
                                    <label htmlFor="name" className="form-label">Name *</label>
                                    <input type="text" id="name" className="form-control" placeholder="Moderator"/>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="domain" className="form-label">Short description *</label>
                                    <input type="text" id="domain" className="form-control" placeholder="Manage users accounts."/>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
                                <button type="button" className="btn btn-primary">Save</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}