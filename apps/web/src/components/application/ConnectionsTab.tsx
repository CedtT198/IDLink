export function ConnectionsTab() {
    return (
        <div>
            <div className="d-xl-flex p-1 rounded-3">
                <div className="flex-shrink-0">
                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/google.png" alt="google" className="me-3" height="30" />
                </div>
                <div className="flex-grow-1 row">
                    <div className="col-9 mb-sm-0 mb-2">
                        <h6 className="mb-0">Google</h6>
                        <small className="text-muted">Calendar and contacts</small>
                    </div>
                    <div className="col-3 text-end">
                        <div className="form-check form-switch">
                            <input className="form-check-input float-end" type="checkbox" role="switch" />
                        </div>
                    </div>
                </div>
            </div><hr />
            <div className="d-xl-flex p-1 rounded-3">
                <div className="flex-shrink-0">
                    <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/facebook.png" alt="google" className="me-3" height="30" />
                </div>
                <div className="flex-grow-1 row">
                    <div className="col-9 mb-sm-0 mb-2">
                        <h6 className="mb-0">Facebook</h6>
                        <small className="text-muted">Calendar and contacts</small>
                    </div>
                    <div className="col-3 text-end">
                        <div className="form-check form-switch">
                            <input className="form-check-input float-end" type="checkbox" role="switch" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}