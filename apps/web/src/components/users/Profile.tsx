import type { User } from "@/store/auth-store";


export function Profile(user: User) {
    return(
        <>
            {/* Profil */}
            <div className="container row mb-4 mx-0 p-0">
                <div className="col-12 col-xl-6 rounded border p-3">
                    <p className="ms-1 fw-bold">More information</p>
                    <div className="row">
                        <span className="col-6 fw-semibold">ID</span>
                        <span className="col-6 bg-label-secondary">{user.id}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Is email verified</span>
                        <span className="col-6">{user.a ?? 'N/A'}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Phone number</span>
                        <span className="col-6">{user.phoneNumber ?? 'N/A'}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Connection</span>
                        <span className="col-6">{user.a ?? 'N/A'}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Latest log</span>
                        <span className="col-6">{user.a ?? 'N/A'}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Last update</span>
                        <span className="col-6">{user.a ?? 'N/A'}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Creation date</span>
                        <span className="col-6">{user.a ?? 'N/A'}</span>
                    </div>
                </div>

                {/* Subscription */}
                <div className="col-12 col-xl-6 rounded border p-3">
                    <p className="ms-1 fw-bold">Subscription</p>
                </div>
            </div>
        </>
    )
}