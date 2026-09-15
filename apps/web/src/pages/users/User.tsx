import { useUsersControllerFindById } from "@/api/generated";
import { Copy } from "@/components/images/Copy";
import { ListLogs } from "@/components/logs/ListLogs";
import { useErrorToast } from "@/components/providers/ToastProvider";
import LoadingScreen from "@/components/ui/LoadingScreen";
import UserAvatar from "@/components/ui/UserAvatar";
import Warning from "@/components/ui/Warning";
import DeleteButton from "@/components/users/DeleteButton";
import { Profile } from "@/components/users/Profile";
import { useAuthStore } from "@/store/auth-store";
import { Link, useParams } from "react-router-dom";

export function User() {
    const { id: idUser } = useParams();
    
    const { data: user, isLoading: loadUser, error: errUser } = useUsersControllerFindById(idUser ?? "", { query: { enabled: !!idUser } });
    useErrorToast(errUser);

    if (!user) return <p>User manquant.</p>;
    if (loadUser) return <LoadingScreen />;
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div className="d-flex">
                    <div className="pt-2">
                        <UserAvatar email="" name="" avatarUrl="" />
                    </div>
                    <div className="ms-3">
                        <h2 className="text-dark mb-1">{user?.name} {user?.firstName}</h2>
                        <p className="text-muted mb-0">{user?.email}
                            <span className="badge rounded-pill bg-label-success rounded mx-1">{}</span>

                            <span className="badge rounded-pill bg-label-danger rounded mx-1">Unverified</span>
                        </p>
                        <p className="text-muted">ID:
                            <span className="badge bg-label-secondary mx-1">{user?.idUser}</span>
                            <Copy text={user?.idUser} />
                        </p>
                    </div>
                </div>
                {/* Update button */}
                {/* <button className="btn btn-primary">Update</button>
                <div>
                    <button className="btn btn-secondary me-1">Cancel</button>
                    <button className="btn btn-primary ms-1">Valid update</button>
                </div> */}
                {/* <CreateApplicationButton/> */}
            </div>

            <div className="nav-align-top mb-4">
                <ul className="nav nav-tabs" role="tablist">
                    <li className="nav-item">
                        <button type="button" className="nav-link active rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-activity" aria-controls="navs-justified-activity" aria-selected="true">
                            Activity
                        </button>
                    </li>
                    <li className="nav-item">
                        <button type="button" className="nav-link rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-settings" aria-controls="navs-justified-settings" aria-selected="false">
                            Settings
                        </button>
                    </li>
                    <li className="nav-item">
                        <button type="button" className="nav-link rounded" role="tab" data-bs-toggle="tab" data-bs-target="#navs-justified-roles" aria-controls="navs-justified-roles" aria-selected="false">
                            Roles
                        </button>
                    </li>
                </ul>
                <hr className="my-0"/>
                <div className="tab-content">
                    {/* Activity */}
                    <div className="tab-pane fade show active" id="navs-justified-activity" role="tabpanel">
                        <ListLogs />
                    </div>
                    {/* Settings */}
                    <div className="tab-pane fade" id="navs-justified-settings" role="tabpanel">
                        <Profile user={user} />
                    </div>
                    {/* Roles */}
                    <div className="tab-pane fade" id="navs-justified-roles" role="tabpanel">
                        <div className="table-responsive text-nowrap rounded-3">
                            <table className="table border rounded-3">
                                <thead className="bg-label-secondary">
                                    <tr className="">
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody className="table-border-bottom-0">
                                    <tr>
                                        <td>
                                            <Link to="/dashboard/application/56e273yui32" className="text-primary d-block fw-semibold">Role name</Link>
                                        </td>
                                        <td>
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Placeat ratione quidem labore
                                        </td>
                                        <td>
                                            <Link to="">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/delete.png' alt="" className="" height={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danger zone */}
            <div>
                <div className="bg-label-danger row p-3 rounded mb-2">
                    <Warning className="col-12 col-xl-10" type="danger" title="Delete the app" text="Please be aware that deleting this user is irreversible."/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <DeleteButton id={user.idUser} name={user.name ?? ''}/>
                    </div>
                </div>
                <div className="bg-label-danger row p-3 rounded">
                    <Warning text="Blocking user blocks their possibility to use the app temporarely"/>
                    <div className="col-12 col-xl-2">
                        <button className="btn btn-danger">Block</button>
                    </div>
                </div>
            </div>
        </>
    )
}