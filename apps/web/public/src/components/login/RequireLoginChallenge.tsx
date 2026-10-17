import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import LoadingScreen from "../ui/LoadingScreen";
import { ErrorPage } from "@/pages/ErrorPage";

export function RequireLoginChallenge({children}: {children: ReactNode}) {
    const [params] = useSearchParams();
    const loginChallenge = params.get('login_challenge');

    const [isAuthorize, setAuthorization] = useState<boolean>(true);
    useEffect(() => {
        if (!loginChallenge) {
            setAuthorization(false);
        }
    }, [loginChallenge]);

    if (!loginChallenge) return <LoadingScreen />;
    if (!isAuthorize) {
        return (
            <ErrorPage
                code="404"
                title="This page does not exist"
                message="Sorry, we couldn't find the resources you're looking for."
            />
        )
    } 
    return <>{children}</>;
}