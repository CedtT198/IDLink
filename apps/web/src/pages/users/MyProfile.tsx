import { Copy } from "@/components/images/Copy";
import UserAvatar from "@/components/ui/UserAvatar";
import Warning from "@/components/ui/Warning";
import DeleteButton from "@/components/users/DeleteButton";
import { ProfileTab } from "@/components/users/ProfileTab";
import { useAuthStore } from "@/store/auth-store";

export function MyProfile() {
    const currentUser = useAuthStore.getState().user!;
    
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Your profile</h1>
                </div>
            </div>
            <p className="text-muted">View and manage personal settings and sessions for this tenant.</p>
            <hr className="mb-3"/>

            <div>
                { !currentUser.emailVerified && (
                    <Warning type="warning" title="Email verification message" text="Your email address has not been verified yet. We’ve sent a verification email to your inbox. Please check your email and follow the link to verify your address." />
                )}
                {/* Profil */}
                <div className="mb-4">
                    <div className="p-3 border rounded mb-4">
                        <div className="d-flex align-items-center">
                            <div className="pt-2">
                                <UserAvatar email={currentUser?.email} name={currentUser?.name} avatarUrl={currentUser?.avatarUrl} />
                            </div>
                            <div className="ms-3">
                                <h2 className="text-dark mb-1">{currentUser?.name} {currentUser?.firstName}</h2>
                                <p className="text-muted mb-0">{currentUser?.email}
                                    <span className={`badge rounded-pill bg-label-${currentUser?.emailVerified ? 'success' : 'danger'} rounded mx-1`}>
                                        {currentUser?.emailVerified ? 'Verified' : 'Unverified'}
                                    </span>
                                </p>
                                <p className="text-muted">ID:
                                    <span className="badge bg-label-secondary mx-1">{currentUser?.id}</span>
                                    <Copy text={currentUser?.id} />
                                </p>
                            </div>
                        </div>
                    </div>
                    <ProfileTab user={currentUser} />
                </div>
                {/* Preferences */}
                <p className="h3">Preferences</p>
                <div className="mb-4">
                    <div className="p-3 border rounded container row m-0">
                        <div className="mb-3 col-12 col-xl-10">
                            <p className="h5">Language</p>
                            <p className="text-muted">Lorem ipsum dolor sit amet consectetur adipisicing elit. Ipsam neque, architecto nesciunt quos rem laborum maiores adipisci rerum deleniti totam ducimus cum eius suscipit excepturi cumque! Totam nihil ullam nostrum.</p>
                        </div>
                        <div className="col-12 col-xl-2">
                            <select className="form-control">
                                <option>English</option>
                                <option>French</option>
                            </select>
                        </div>
                    </div>
                </div>
                {/* Security */}
                <p className="h3">Security</p>
                <div className="mb-4">
                    <div className="p-3 border rounded container row m-0">
                        <div className="mb-3 col-12 col-xl-10">
                            <p className="h5">Password</p>
                            <p className="text-muted">Lorem ipsum dolor sit amet consectetur adipisicing elit. Ipsam neque, architecto nesciunt quos rem laborum maiores adipisci rerum deleniti totam ducimus cum eius suscipit excepturi cumque! Totam nihil ullam nostrum.</p>
                        </div>
                        <div className="col-12 col-xl-2">
                            <button className="btn btn-warning">Change</button>
                        </div>
                    </div>
                </div>
                <hr className="my-5"/>
                <div className="bg-label-danger row p-3 rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Delete the app" text="Please be aware that deleting your account is irreversible. And all your tenants, applications,... will be deleted as well."/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <DeleteButton id={currentUser.id} name={currentUser.name ?? ''}/>
                    </div>
                </div>
            </div>
        </>
    )
}