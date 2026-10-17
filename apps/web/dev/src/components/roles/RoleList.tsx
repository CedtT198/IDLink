import type { Role } from "@/api/generated/models";
import { Link } from "react-router-dom";
import DeleteButton from "./DeleteButton";

interface Props {
    roles: Role[]
    canDelete?: boolean
}

export function RoleList({roles, canDelete=true}: Props) {
    return (
        <div>
            <div className="table-responsive text-nowrap">
                <table className="table table-hover border rounded align-middle">
                    <thead className="bg-label-secondary">
                        <tr className="">
                            <th>Name</th>
                            <th>Description</th>
                            {canDelete && <th></th>}
                        </tr>
                    </thead>
                    <tbody className="table-border-bottom-0">
                        {roles.map((role) => (
                            <tr key={role.idRole}>
                                <td>
                                    <Link to="" className="text-primary d-block fw-semibold">{role.name}</Link>
                                </td>
                                <td>{role.description}</td>
                                {canDelete &&
                                    <td className="text-end">
                                        <DeleteButton idApp={role.idApplication} idRole={role.idRole} name={role.name ?? ''}/>
                                    </td>
                                }
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="text-center text-muted">
                <span className="fw-bold">{roles.length}</span>
                <span> record(s)</span>
            </div>
        </div>
    )
}