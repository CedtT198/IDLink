import { axiosError } from "@/api/axios-instance";
import {
    getRolesControllerFindAllRolesInTenantQueryKey,
    useRolesControllerAssign,
    useRolesControllerFindAllRolesInTenant,
} from "@/api/generated";
import type { Role } from "@/api/generated/models";
import { useErrorToast, useToast } from "@/components/providers/ToastProvider";
import { useState } from "react";
import LoadingScreen from "../ui/loading/LoadingScreen";
import { useTenantStore } from "@/store/tenant-store";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

type AssignRoleButtonProps = {
    idUser: string;
    userLabel: string; // ex: nom / email de l'utilisateur, affiché dans le modal
};

export default function AssignRoleButton({ idUser, userLabel }: AssignRoleButtonProps) {
    const currentTenant = useTenantStore((s) => s.tenant)!;
    const modalId = `assignRoleModal-${idUser}`;

    // liste des rôles du tenant
    const {
        data: roles = [] as Role[],
        isLoading: loadRoles,
        error: errRoles,
    } = useRolesControllerFindAllRolesInTenant(currentTenant.idTenant);
    useErrorToast(errRoles);

    // rôle sélectionné
    const [selectedRoleId, setSelectedRoleId] = useState<string>("");
    const selectedRole = roles.find((r) => r.idRole === selectedRoleId);

    const queryClient = useQueryClient();
    const { setSuccess, setError } = useToast();

    // POST applications/:idApplication/users/:idUser/roles/assign
    const { mutate, isPending } = useRolesControllerAssign({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: getRolesControllerFindAllRolesInTenantQueryKey(currentTenant.idTenant),
                });
                setSuccess("Role assigned successfully");
                setSelectedRoleId("");
            },
            onError: (err) => {
                setError(axiosError(err));
            },
        },
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRole) return;
        mutate({
            idApplication: selectedRole.idApplication,
            idUser,
            data: { idRole: selectedRole.idRole },
        });
    };

    if (loadRoles) return <LoadingScreen />;

    return (
        <>
            <button
                type="button"
                className="btn btn-primary d-flex align-items-center"
                data-bs-toggle="modal"
                data-bs-target={`#${modalId}`}
            >
                <div className="me-3 pb-1">
                    <i className="bx bx-user-plus" />
                </div>
                <div>Assign role</div>
            </button>

            {/* Modal */}
            <div className="modal fade" id={modalId} tabIndex={-1} aria-hidden="true">
                <form className="mb-3" onSubmit={submit}>
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header mb-0">
                                <h5 className="modal-title mb-0">
                                    Assign a role{userLabel ? ` to ${userLabel}` : ""}
                                </h5>
                            </div>

                            {roles.length === 0 ? (
                                <>
                                    <div className="modal-body text-center my-5 py-5">
                                        <p className="h1 mb-2">No roles found.</p>
                                        <p className="text-muted">
                                            Please{" "}
                                            <Link to="/dashboard/roles" className="text-danger" data-bs-dismiss="modal">
                                                create a role
                                            </Link>{" "}
                                            before trying to assign one.
                                        </p>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-dark" data-bs-dismiss="modal">
                                            Close
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="modal-body">
                                        <p className="text-muted mb-2">Select a role:</p>
                                        <div className="list-group" style={{ maxHeight: 320, overflowY: "auto" }}>
                                            {roles.map((role) => (
                                                <label
                                                    key={role.idRole}
                                                    className={`list-group-item list-group-item-action d-flex align-items-start ${
                                                        selectedRoleId === role.idRole ? "active" : ""
                                                    }`}
                                                    style={{ cursor: "pointer" }}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="idRole"
                                                        className="form-check-input me-3 mt-1"
                                                        value={role.idRole}
                                                        checked={selectedRoleId === role.idRole}
                                                        onChange={() => setSelectedRoleId(role.idRole)}
                                                    />
                                                    <div>
                                                        <div className="fw-semibold">{role.name}</div>
                                                        {role.description && (
                                                            <small className={selectedRoleId === role.idRole ? "" : "text-muted"}>
                                                                {role.description}
                                                            </small>
                                                        )}
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-dark" data-bs-dismiss="modal">
                                            Close
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={isPending || !selectedRole}
                                        >
                                            {isPending ? "Assigning role..." : "Assign"}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}