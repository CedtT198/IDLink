import type { User } from "@/api/generated/models";
import { Link } from "react-router-dom";
import UserAvatar from "./UserAvatar";
import { timeAgo } from "@/util/timeAgo";
import { Copy } from "../ui/buttons/Copy";

interface Props {
    users: User[]
}

export function UserList({users}: Props) {
    return (
        <div>
            <div className="table-responsive text-nowrap rounded-3">
                <table className="table table-hover border rounded align-middle">
                    <thead className="bg-label-secondary">
                        <tr className="">
                            <th>Name</th>
                            <th>User ID</th>
                            {/* <th>Connection</th> */}
                            <th>Latest login</th>
                        </tr>
                    </thead>
                    <tbody className="table-border-bottom-0">
                        {users.map((u) => (
                            <tr>
                                <td className="d-flex align-items-center">
                                    <div className="me-3">
                                        <UserAvatar email={u.email} name={u.name!} avatarUrl={u.avatarUrl} />
                                    </div>
                                    <div>
                                        <Link to={`/dashboard/user/${u.idUser}`} className="text-primary fw-semibold mb-0 d-block">{u.name} {u.firstName}</Link>
                                        <span className="text-muted m-0">{u.email}</span>
                                    </div>
                                </td>
                                <td>
                                    <span className="badge bg-label-secondary me-2">{u.idUser}</span>
                                    <Copy text={u.idUser}/>
                                </td>
                                {/* <td></td> */}
                                <td>{timeAgo(u.latestLog!)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="text-center text-muted">
                <span className="fw-bold">{users.length}</span>
                <span> record(s)</span>
            </div>
        </div>
    )
}