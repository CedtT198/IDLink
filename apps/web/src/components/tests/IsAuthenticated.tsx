import { useAuthStore } from "@/store/auth-store";

export function IsAuthenticated() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    return <div>{isAuthenticated ? "Connected" : "Not connected"}</div>;
}