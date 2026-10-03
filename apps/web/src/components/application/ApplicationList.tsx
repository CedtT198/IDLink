import type { ApplicationWithType } from "@/api/generated/models";
import { Link } from "react-router-dom";
import { Copy } from "../images/Copy";

interface Props {
    apps: ApplicationWithType[]
}

export function ApplicationList({apps}: Props) {
    return (
        <>
            <div className="table-responsive text-nowrap rounded">
                <table className="table table-hover border rounded align-middle">
                    <thead className="bg-label-secondary">
                        <tr className="">
                            <th>Name</th>
                            <th>ID</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody className="table-border-bottom-0">
                        {apps.map((app) => {
                            return (
                                <tr key={app.idApplication}>
                                    <td className="d-flex align-items-center">
                                        <div className="mx-1 bg-label-secondary p-2 rounded">
                                            <img src={app.applicationType.img} alt={app.applicationType.name} height={25} />
                                        </div>
                                        <div className="mx-1">
                                            <Link to={`/dashboard/application/${app.idApplication}`} className="text-primary fw-semibold d-block mb-0">{app.name}</Link>
                                            <span className="text-muted m-0">{app.applicationType.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        Client ID: <span className="badge bg-label-secondary mx-2">{app.clientId}</span>
                                        <Copy text={app.clientId}/>
                                    </td>
                                    <td className="text-end">
                                        <Link to={`/dashboard/application/${app.idApplication}`}>
                                            <img src='/img/sidebar/setting.png' alt="" className="" height={14} />
                                        </Link>
                                    </td>
                                </tr>
                                )
                            })
                        }
                    </tbody>
                </table>
            </div>
            <div className="text-center text-muted">
                <span className="fw-bold">{apps.length}</span>
                <span> record(s)</span>
            </div>
        </>
    )
}