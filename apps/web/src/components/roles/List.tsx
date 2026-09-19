import type { Role } from "@/api/generated/models";
import { Link } from "react-router-dom";

interface Props {
    roles: Role[]
}

export function List({roles}: Props) {
    return (
        <div>
            <div className="table-responsive text-nowrap">
                <table className="table table-hover border rounded align-middle">
                    <thead className="bg-label-secondary">
                        <tr className="">
                            <th>Name</th>
                            <th>Description</th>
                            {/* <th></th> */}
                        </tr>
                    </thead>
                    <tbody className="table-border-bottom-0">
                        {roles.map((role) => (
                            <tr>
                                <td>
                                    <Link to="" className="text-primary d-block fw-semibold">{role.name}</Link>
                                </td>
                                <td>{role.description}</td>
                                {/* <td>
                                    <Link to="">
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/setting.png' alt="" className="" height={14} />
                                    </Link>
                                </td> */}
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