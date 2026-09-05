import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/auth-store'
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function ProtectedRoute() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const isLoading = useAuthStore((s) => s.isLoading);

    if (isLoading) return <LoadingScreen />
    if (!isAuthenticated)return <Navigate to="/login" replace />

    return <Outlet />
}