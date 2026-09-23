import { IDLinkLogo } from "@/components/images/IDLinkLogo";
import { useAuthStore } from "@/store/auth-store";
import { Link } from "react-router-dom";

interface ErrorPageProps {
    code?: string;
    title: string;
    message: string;
    loginPath?: string;
}

export function ErrorPage({ code, title, message, loginPath = "/login" }: ErrorPageProps) {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    return (
        <div className="content-wrapper">
            <div className="container-xxl flex-grow-1 container-p-y">
                <div className='px-xl-5'>
                    <div className='px-xl-5'>
                        <div className='px-xl-5 pt-5 d-flex justify-content-center'>
                            <div className="pt-4 text-center">
                                <div>
                                    <IDLinkLogo height="125" />
                                </div>
                                <div>
                                    {code && <p className="h3 text-primary fw-bold mb-2">{code}</p>}
                                    <p className="h1 text-dark mb-2">{title}</p>
                                    <p className="text-muted">{message}</p>
                                </div>
                                <div>
                                    {isAuthenticated ? (
                                        <button className="btn btn-primary" onClick={() => window.history.back()}>
                                            ← Go Back
                                        </button>
                                    ) : (
                                        <Link className="btn btn-primary" to={loginPath}>
                                            Login
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}