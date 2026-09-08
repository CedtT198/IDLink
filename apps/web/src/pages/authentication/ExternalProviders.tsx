export function ExternalProviders() {
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">External providers</h1>
                </div>
            </div>
            <p className="text-muted">Configure social connections like all applications in this tenant can use. To enable/disable them, go to Application/connection(s).</p>
            <hr />
            <div>
                {/* Search */}
                <div className="d-flex mb-5">
                    <div className="input-group input-group-merge">
                        <span className="input-group-text" id="basic-addon-search31">
                            <i className="bx bx-search"></i>
                        </span>
                        <input type="text" className="form-control" placeholder="Search by external provider name..." aria-label="Search..." aria-describedby="basic-addon-search31"/>
                    </div>
                </div>
                {/* List */}
                <div className="">
                    <div className="d-flex border p-3 rounded-3">
                        <div className="flex-shrink-0">
                            <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/google.png" alt="google" className="me-3" height="30" />
                        </div>
                        <div className="flex-grow-1 row">
                            <div className="col-9 mb-sm-0 mb-2">
                                <h6 className="mb-0">Google</h6>
                                <small className="text-muted">Calendar and contacts</small>
                            </div>
                            <div className="col-3 text-end">
                                <button type="button" className="btn btn-icon btn-outline-white text-danger">
                                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/delete.png" alt="google" className="me-3" height="20" />
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="d-flex border p-3 rounded-3">
                        <div className="flex-shrink-0">
                            <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/facebook.png" alt="google" className="me-3" height="30" />
                        </div>
                        <div className="flex-grow-1 row">
                            <div className="col-9 mb-sm-0 mb-2">
                                <h6 className="mb-0">Facebook</h6>
                                <small className="text-muted">Calendar and contacts</small>
                            </div>
                            <div className="col-3 text-end">
                                <button type="button" className="btn btn-icon btn-outline-white text-danger">
                                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/delete.png" alt="google" className="me-3" height="20" />
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="d-flex border p-3 rounded-3">
                        <div className="flex-shrink-0">
                            <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/asana.png" alt="google" className="me-3" height="30" />
                        </div>
                        <div className="flex-grow-1 row">
                            <div className="col-9 mb-sm-0 mb-2">
                                <h6 className="mb-0">Asana</h6>
                                <small className="text-muted">Calendar and contacts</small>
                            </div>
                            <div className="col-3 text-end">
                                <button type="button" className="btn btn-icon btn-outline-white text-danger">
                                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/plus-emp-square.png" alt="google" className="me-3" height="20" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}