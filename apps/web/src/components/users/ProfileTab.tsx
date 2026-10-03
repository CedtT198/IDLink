import { timeAgo } from "@/util/timeAgo";
import Warning from "../ui/Warning";
import DeleteButton from "./DeleteButton";
import type { Developer } from "@/store/auth-store";
import type { User } from "@/api/generated/models";

interface Props {
    user: Developer | User
}

export function ProfileTab({user}: Props) {
    console.log(user);
    const userId = 'idUser' in user ? user.idUser : user.id;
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
                        {/* <span className="col-6">{user.a ?? 'N/A'}</span> */}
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
            
            {/* Danger zone */}
            <div>
                <div className="bg-label-danger row rounded mb-2">
                    <Warning className="col-12 col-xl-10" type="danger" title="Delete the user" text="Please be aware that deleting this user is irreversible."/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <DeleteButton id={userId} name={user.name ?? ''}/>
                    </div>
                </div>
                <div className="bg-label-danger row rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Block this user" text="Blocking user blocks their possibility to use the app temporarely"/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <button className="btn btn-danger">Block</button>
                    </div>
                </div>
            </div>
        </>
    )
}