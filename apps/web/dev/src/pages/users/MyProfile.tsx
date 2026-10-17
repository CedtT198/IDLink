import { useState, type ReactNode } from "react";
import { Copy } from "@/components/ui/buttons/Copy";
import UserAvatar from "@/components/users/UserAvatar";
import { ProfileTab } from "@/components/users/ProfileTab";
import { useAuthStore } from "@/store/auth-store";
import DangerZone from "@/components/ui/DangerZone";
import DeleteButton from "@/components/users/DeleteButton";

interface SettingRowProps {
    icon: string;
    title: string;
    description: string;
    children: ReactNode;
}

/** Ligne de réglage réutilisable : icône + texte à gauche, action à droite. */
function SettingRow({ icon, title, description, children }: SettingRowProps) {
    return (
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 p-4">
            <div className="d-flex align-items-start gap-3">
                <span className="avatar avatar-sm flex-shrink-0">
                    <span className="avatar-initial rounded bg-label-primary">
                        <i className={`bx ${icon}`} />
                    </span>
                </span>
                <div>
                    <h6 className="mb-1">{title}</h6>
                    <p className="text-muted small mb-0">{description}</p>
                </div>
            </div>
            <div className="flex-shrink-0">{children}</div>
        </div>
    );
}

export function MyProfile() {
    // Hook (et non getState) pour que la page se mette à jour si le store change
    const currentUser = useAuthStore((state) => state.user);
    const [language, setLanguage] = useState("en");

    if (!currentUser) return null;

    const fullName =
        [currentUser.firstName, currentUser.name].filter(Boolean).join(" ") ||
        currentUser.email;

    return (
        <>
            <div className="mb-4">
                <h1 className="h2 text-dark mb-1">Your profile</h1>
                <p className="text-muted mb-0">
                    View and manage personal settings and sessions for this tenant.
                </p>
            </div>

            {/* Identity card */}
            <div className="card mb-4 overflow-hidden">
                <div className="card-body">
                    <div className="d-flex flex-column flex-sm-row align-items-center align-items-sm-end gap-3 text-center text-sm-start">
                        <div
                            className="rounded-circle bg-white p-1 shadow-sm"
                            style={{ marginTop: -40 }}
                        >
                            <UserAvatar
                                email={currentUser.email}
                                name={currentUser.name}
                                avatarUrl={currentUser.avatarUrl}
                            />
                        </div>

                        <div className="flex-grow-1">
                            <h2 className="h4 text-dark mb-1">{fullName}</h2>
                            <div className="d-flex flex-wrap justify-content-center justify-content-sm-start align-items-center gap-2 text-muted">
                                <span>
                                    <i className="bx bx-envelope me-1" />
                                    {currentUser.email}
                                </span>
                                <span
                                    className={`badge rounded-pill bg-label-${
                                        currentUser.emailVerified ? "success" : "danger"
                                    }`}
                                >
                                    <i
                                        className={`bx ${
                                            currentUser.emailVerified
                                                ? "bx-check-circle"
                                                : "bx-error-circle"
                                        } me-1`}
                                    />
                                    {currentUser.emailVerified ? "Verified" : "Unverified"}
                                </span>
                            </div>
                        </div>

                        <div className="d-flex align-items-center gap-2 pb-1">
                            <span className="text-muted small">ID</span>
                            <code className="badge bg-label-secondary text-truncate" style={{ maxWidth: 260 }}>
                                {currentUser.id}
                            </code>
                            <Copy text={currentUser.id} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Information  & Subscription*/}
            <ProfileTab user={currentUser} />

            {/* Preferences */}
            <section className="mb-5" aria-labelledby="preferences-title">
                <h2 id="preferences-title" className="h5 text-dark mb-3">
                    Preferences
                </h2>
                <div className="card">
                    <SettingRow
                        icon="bx-globe"
                        title="Language"
                        description="Choose the language used across the dashboard."
                    >
                        <label htmlFor="language-select" className="visually-hidden">
                            Language
                        </label>
                        <select
                            id="language-select"
                            className="form-select"
                            style={{ minWidth: 160 }}
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                        >
                            <option value="en">English</option>
                            <option value="fr">Français</option>
                        </select>
                    </SettingRow>
                </div>
            </section>

            {/* Security */}
            <section className="mb-5" aria-labelledby="security-title">
                <h2 id="security-title" className="h5 text-dark mb-3">
                    Security
                </h2>
                <div className="card">
                    <SettingRow
                        icon="bx-lock-alt"
                        title="Password"
                        description="Use a strong, unique password and change it regularly to keep your account safe."
                    >
                        <button type="button" className="btn btn-warning">
                            <i className="bx bx-edit-alt me-1" />
                            Change
                        </button>
                    </SettingRow>
                </div>
            </section>
            
            <DangerZone
                entity="user"
                // blockAction={<button type="button" className="btn btn-danger">Block</button>}
                deleteAction={<DeleteButton id={currentUser.id} name={currentUser.name ?? ""} />}
            />
        </>
    );
}