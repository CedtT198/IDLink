import { useEffect, type ReactNode } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import LoadingScreen from "../ui/loading/LoadingScreen";
import { goToLoginWithReturn } from "../others/authRedirect";

export function RequireLoginChallenge({children}: {children: ReactNode}) {
    const [params] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const loginChallenge = params.get('login_challenge');

    useEffect(() => {
        if (!loginChallenge) {
            goToLoginWithReturn(navigate, location.pathname);
        }
    }, [loginChallenge]);

    if (!loginChallenge) return <LoadingScreen />;
    return <>{children}</>;
}