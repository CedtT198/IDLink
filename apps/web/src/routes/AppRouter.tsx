import { createBrowserRouter } from 'react-router-dom'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'
import { Login } from '@/pages/auth/Login'
import { Register } from '@/pages/auth/Register'
import { Dashboard } from '@/pages/dashboard/Dashboard'
import { NotFound } from '@/pages/NotFound'
import { RolesList } from '@/pages/roles/RolesList'
import { UsersList } from '@/pages/users/UsersList'
import { StartLogin } from '@/components/others/StartLogin'
import { RequireSearchParams } from '@/components/others/RequireSearchParams'
import { LoginCallback } from '@/components/others/LoginCallback'


export const router = createBrowserRouter([
    {
        element: <AuthLayout />,
        children: [
            { path: '/login', element: <StartLogin/> },
            { path: '/auth', element:(
                <RequireSearchParams params={['login_challenge']} route="/register">
                    <Login/>
                </RequireSearchParams>
            )},
            { path: '/login-callback', element: (
                <RequireSearchParams params={['code']} route="/login">
                    <LoginCallback/>
                </RequireSearchParams>
            ) },
            { path: '/register', element: <Register/> },
        ],
    },
    {
        element: <ProtectedRoute />,
        children: [
            { path: '/dashboard', element: <DashboardLayout />,
                children: [
                    { index: true, element: <Dashboard/> },
                    { path: 'users', element: <UsersList/> },
                    { path: 'roles', element: <RolesList/> },
                ],
            },
        ],
    },
    { path: '*', element: <NotFound/> },
])