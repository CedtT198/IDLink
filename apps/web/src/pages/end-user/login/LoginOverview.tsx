import { useBrandingStore } from "@/components/end-user/login/login-design.store";
import { LoginPreview, type PreviewVariant } from "@/components/end-user/login/LoginPreview";
import { useLoginDesign } from "@/components/end-user/login/use-login-design";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { useState } from "react";
import { Link } from "react-router-dom";

export function LoginOverview() {
    const theme = useBrandingStore((s) => s.saved);
    const [variant, setVariant] = useState<PreviewVariant>("login");

    const { isLoading, isError, refetch } = useLoginDesign();
    if (isLoading) return <LoadingScreen />;
    return (
        <>
            <div className="d-xl-flex justify-content-between align-items-center mb-3">
                <div>
                    <h1 className="text-dark mb-1">End-User Login Overview</h1>
                </div>
                
                <Link to="/dashboard/end-user-login/edit" type="button" className="btn btn-primary d-flex align-items-center">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/branding/pencil.png' alt="" className="" height={15} />
                    </div>
                    <div>Edit</div>
                </Link>
            </div>
            <p className="text-muted">Update your end-user login page that can handle all of the authentication flows. Use a visual editor to personalize colors, fonts, and layout to match your brand.</p>
            <hr />
            
            {isError && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
                    <span>Couldn't load your login design. The preview below shows the default theme.</span>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => refetch()}>Retry</button>
                </div>
            )}

            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
                <div className="btn-group btn-group-sm" role="group" aria-label="Preview page">
                    <button type="button" className={`btn ${variant === "login" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setVariant("login")}>
                        Login
                    </button>
                    <button type="button" className={`btn ${variant === "register" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setVariant("register")}>
                        Register
                    </button>
                </div>
            </div>
 
            {/* Fake navigator */}
            <div className="bro-frame">
                <div className="bro-frame-bar">
                    <div className="bro-frame-nav" aria-hidden>
                        <span>←</span><span>→</span><span>⟳</span>
                    </div>
                    <div className="bro-frame-url">
                        <i className="bx bx-lock-alt" aria-hidden />
                        <span>idlink.com/auth/{variant}</span>
                    </div>
                </div>
 
                <div className="bro-frame-body" style={{ background: theme.colors.pageBackground }}>
                    <LoginPreview theme={theme} variant={variant} />
                </div>
            </div>
        </>
    )
}