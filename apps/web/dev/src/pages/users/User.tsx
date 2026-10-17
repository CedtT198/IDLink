import { useUsersControllerFindById } from "@/api/generated";
import { Copy } from "@/components/ui/buttons/Copy";
import { useErrorToast } from "@/components/providers/ToastProvider";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";
import UserAvatar from "@/components/users/UserAvatar";
import { ProfileTab } from "@/components/users/ProfileTab";
import { RolesTab } from "@/components/users/RolesTab";
import { useParams } from "react-router-dom";
import { ErrorPage } from "../ErrorPage";
import DangerZone from "@/components/ui/DangerZone";
import DeleteButton from "@/components/users/DeleteButton";
import "@/components/others/modern-tabs.css";

export function User() {
    const { id: idUser } = useParams();
    
    const { data: user, isLoading: loadUser, error: errUser } = useUsersControllerFindById(idUser ?? "", { query: { enabled: !!idUser } });
    useErrorToast(errUser);

    if (loadUser) return <LoadingScreen />;
    if (!idUser || !user) {
        return (
            <ErrorPage
                code="404"
                title="User not found"
                message="The requested user could not be found."
            />
        );
    }
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div className="d-flex">
                    <div className="pt-2">
                        <UserAvatar email={user?.email} name={user?.name} avatarUrl={user?.avatarUrl} />
                    </div>
                    <div className="ms-3">
                        <h2 className="text-dark mb-1">{user?.name} {user?.firstName}</h2>
                        <p className="text-muted mb-0">{user?.email}
                            <span className={`badge rounded-pill bg-label-${user?.emailVerified ? 'success' : 'danger'} rounded mx-1`}>
                                {user?.emailVerified ? 'Verified' : 'Unverified'}
                            </span>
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
                <ul className="nav modern-tabs" role="tablist">
                    <li className="nav-item">
                        <button type="button" className="nav-link active" role="tab" data-bs-toggle="tab"
                                data-bs-target="#user-settings" aria-controls="user-settings" aria-selected="true">
                            <i className="bx bx-cog" />
                            Settings
                        </button>
                    </li>
                    <li className="nav-item">
                        <button type="button" className="nav-link" role="tab" data-bs-toggle="tab"
                                data-bs-target="#user-roles" aria-controls="user-roles" aria-selected="false">
                            <i className="bx bx-shield-quarter" />
                            Roles
                        </button>
                    </li>
                </ul>
                <hr className="my-0"/>

                <div className="tab-content mt-3 p-0">
                    <div className="tab-pane fade show active" id="user-settings" role="tabpanel">
                        <ProfileTab user={user} />
                        <DangerZone
                            entity="user"
                            blockAction={<button type="button" className="btn text-danger"><i className="bx bx-block" /></button>}
                            deleteAction={<DeleteButton id={user.idUser} name={user.name ?? ""} />}
                        />
                    </div>
                    {/* Roles */}
                    <div className="tab-pane fade" id="user-roles" role="tabpanel">
                        <RolesTab idUser={user.idUser} email={user.email ?? undefined} phoneNumber={user.phoneNumber ?? undefined} firstName={user.firstName ?? undefined} name={user.name ?? undefined} />
                    </div>
                </div>
            </div>
        </>
    )
}