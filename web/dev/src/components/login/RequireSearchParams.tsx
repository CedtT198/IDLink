import { useEffect, type ReactNode } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useToast } from "../providers/ToastProvider";

export function RequireSearchParams({ params, children, route }: { params: string[]; children: ReactNode, route: string }) {
    const [searchParams] = useSearchParams();
    const missing = params.some(p => !searchParams.get(p));

    const { setError } = useToast();
    useEffect(() => {
        if (missing) {
            setError(`Missing parameter(s): '${params}'.`);
        }
    }, [missing]);

    if (missing) {
        return <Navigate to={route} replace />;
    }

    return <>{children}</>;
}