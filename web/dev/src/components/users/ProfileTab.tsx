import type { ReactNode } from "react";
import { timeAgo } from "@/util/timeAgo";
import type { Developer } from "@/store/auth-store";
import type { User } from "@/api/generated/models";

interface Props {
    user: Developer | User;
}

interface InfoRowProps {
    icon: string;
    label: string;
    children: ReactNode;
}

function InfoRow({ icon, label, children }: InfoRowProps) {
    return (
        <li className="d-flex align-items-center justify-content-between py-2 border-bottom">
            <span className="fw-semibold text-dark">
                <i className={`bx ${icon} text-muted me-2`} />
                {label}
            </span>
            <span className="text-muted text-end">{children}</span>
        </li>
    );
}

const dateOrNA = (value?: string | Date | null) =>
    value ? timeAgo(value instanceof Date ? value.toISOString() : value) : "N/A";

export function ProfileTab({ user }: Props) {
    return (
        <>
            <div className="row g-4 mb-5">
                {/* Informations */}
                <div className="col-12 col-lg-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">More information</h5>
                        </div>
                        <div className="card-body pt-0">
                            <ul className="list-unstyled mb-0">
                                <InfoRow icon="bx-phone" label="Phone number">
                                    {user.phoneNumber ?? "N/A"}
                                </InfoRow>
                                <InfoRow icon="bx-link" label="Connection">
                                    N/A
                                </InfoRow>
                                <InfoRow icon="bx-history" label="Latest log">
                                    {dateOrNA(user.latestLog)}
                                </InfoRow>
                                <InfoRow icon="bx-refresh" label="Last update">
                                    {dateOrNA(user.updateDate)}
                                </InfoRow>
                                <InfoRow icon="bx-calendar" label="Creation date">
                                    {dateOrNA(user.creationDate)}
                                </InfoRow>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Abonnement */}
                <div className="col-12 col-lg-6">
                    <div className="card h-100">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Subscription</h5>
                        </div>
                        <div className="card-body d-flex flex-column align-items-center justify-content-center text-center">
                            <span className="avatar avatar-lg mb-3">
                                <span className="avatar-initial rounded-circle bg-label-warning">
                                    <i className="bx bxs-crown fs-3" />
                                </span>
                            </span>
                            <h6 className="mb-1">No active subscription</h6>
                            <p className="text-muted small mb-3">
                                Upgrade your plan to unlock more features.
                            </p>
                            <button type="button" className="btn btn-warning btn-sm">
                                <i className="bx bxs-crown me-1" />
                                Upgrade plan
                            </button>
                        </div>
                    </div>
                </div>
            </div>

        </>
    );
}