import type { User } from "@/api/generated/models";
import { timeAgo } from "@/util/timeAgo";

interface ProfileUser {
    phoneNumber?: string | null;
    latestLog?: string | null;
    updateDate?: string | null;
    creationDate?: string | null;
}

interface Props {
    user: ProfileUser
}

export function Profile({user}: Props) {
    console.log(user);
    return(
        <>
            {/* Profil */}
            <div className="container row mb-4 mx-0 p-0">
                <div className="col-12 col-xl-6 rounded border p-3">
                    <p className="ms-1 fw-bold">More information</p>
                    {/* <div className="row">
                        <span className="col-6 fw-semibold">ID</span>
                        <span className="col-6 bg-label-secondary">{user.idUser}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Is email verified</span>
                        <span className="col-6">{user.emailVerified ?? 'N/A'}</span>
                    </div> */}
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
                        <span className="col-6">{user.latestLog ? timeAgo(user.latestLog) : 'N/A'}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Last update</span>
                        <span className="col-6">{user.updateDate ? timeAgo(user.updateDate) : 'N/A'}</span>
                    </div>
                    <div className="row">
                        <span className="col-6 fw-semibold">Creation date</span>
                        <span className="col-6">{user.creationDate ? timeAgo(user.creationDate) : 'N/A'}</span>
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