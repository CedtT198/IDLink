import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { IsAuthenticated } from "@/components/tests/IsAuthenticated";
import { Link } from "react-router-dom";

export function NotFound() {
    return(
        <div className="content-wrapper">
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className='px-xl-5'>
                    <div className='px-xl-5'>
                        <div className='px-xl-5 pt-5 d-flex justify-content-center'>
                            <div className="pt-4 text-center">
                                <div>
                                    <IDLinkLogo height="125"/>
                                    {/* <IDLinkLogo theme="standard-trans"height="125"/> */}
                                </div>
                                <div>
                                    <p className="h3 text-primary fw-bold mb-2">404</p>
                                    <p className="h1 text-dark mb-2">This page does not exist</p>
                                    <p className="text-muted">Sorry, we couldn't find the page you're looking for.</p>
                                </div>
                                <div>
                                    <IsAuthenticated />
                                    <Link to="/dashboard">Back to dashboard</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}