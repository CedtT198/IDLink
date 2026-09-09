export function Feedback() {
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Feedback</h1>
                </div>
            </div>
            <p className="text-muted">Share with us your experience using <span className="text-primary">IDLink</span>, either it's bad or good, please let us know.</p>
            <hr />
            {/* Form */}
            <div>
                <div className="py-3 px-xl-5">
                    <div className="px-xl-5">
                        <div className="px-xl-5">
                            <div className="px-xl-5">
                                <div className="mb-4">
                                    <div className="mb-3">
                                        <label htmlFor="comment" className="form-label">Comment *</label>
                                        <textarea id="comment" className="form-control" required></textarea>
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="email" className="form-label">Email *</label>
                                        <input type="email" id="email" className="form-control" placeholder="example@gmail.com" required />
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="rate" className="form-label">Rating *</label>
                                        <input type="range" className="form-range" min="1" max="10" step="1" id="rate" />
                                        <div className="form-text text-center">0/10</div>
                                    </div>
                                </div>
                                <div>
                                    <button className="btn btn-primary">Submit</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}