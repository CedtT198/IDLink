import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/auth-store'
import LoadingScreen from '@/components/ui/loading/LoadingScreen';

export default function ProtectedRoute() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const user = useAuthStore((s) => s.user);
    const isLoading = useAuthStore((s) => s.isLoading);

    if (isLoading) return <LoadingScreen />
    if (!isAuthenticated || !user) {
        // alert("NON AUTHENTICATED");
        return <Navigate to="/login" replace />
    }

    return <Outlet />
}