import CreateUserButton from "@/components/ui/buttons/CreateUserButton";
import UserAvatar from "@/components/ui/UserAvatar";
import { Link } from "react-router-dom";

export function Users() {
    return(
        <>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-1">Users</h1>
                </div>
                <CreateUserButton/>
            </div>
            <p className="text-muted">Manage user identities by creating and provisioning users, resetting passwords, blocking and deleting accounts.</p>
            <hr />
            <div>
                <div className="text-center mt-5 pt-5">
                    <p className="h1 mb-1">No users found.</p>
                    <p className="text-muted">Try to<span className="text-primary"> create.</span></p>
                </div>
                {/* Search */}
                <div className="d-flex mb-5">
                    <div className="input-group input-group-merge">
                        <span className="input-group-text" id="basic-addon-search31">
                            <i className="bx bx-search"></i>
                        </span>
                        <input type="text" className="form-control" placeholder="Search by user name or his email..." aria-label="Search..." aria-describedby="basic-addon-search31"/>
                    </div>
                </div>
                {/* List */}
                <div className="table-responsive text-nowrap rounded-3">
                    <table className="table border rounded-3">
                        <thead className="bg-label-secondary">
                            <tr className="">
                                <th>Name</th>
                                <th>User ID</th>
                                <th>Connection</th>
                                <th>Latest login</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody className="table-border-bottom-0">
                            <tr>
                                <td className="d-flex align-items-center">
                                    <div className="me-3">
                                        <UserAvatar email="username" name="User name" avatarUrl="" />
                                    </div>
                                    <div>
                                        <Link to="/dashboard/user/56e273yui32" className="text-primary fw-semibold mb-0 d-block">User name</Link>
                                        <span className="text-dark m-0">email</span>
                                    </div>
                                </td>
                                <td>
                                    <span className="badge bg-label-secondary me-2">few-23f-3-f-ef23634262</span>
                                    <Link to="">
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="" className="" height={15} />
                                    </Link>
                                </td>
                                <td>Local</td>
                                <td>2 days ago</td>
                                <td>
                                    <Link to="">
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/setting.png' alt="" className="" height={14} />
                                    </Link>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}