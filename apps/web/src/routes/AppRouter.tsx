import { createBrowserRouter } from 'react-router-dom'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'
import { Login } from '@/pages/auth/Login'
import { Register } from '@/pages/auth/Register'
import { Dashboard } from '@/pages/dashboard/Dashboard'
import { NotFound } from '@/pages/NotFound'
import { Roles } from '@/pages/roles/Roles'
import { StartLogin } from '@/components/others/StartLogin'
import { RequireSearchParams } from '@/components/others/RequireSearchParams'
import { LoginCallback } from '@/components/others/LoginCallback'
import { Applications } from '@/pages/applications/Applications'
import { Application } from '@/pages/applications/Application'
import { Tenants } from '@/pages/tenants/Tenants'
import { ExternalProviders } from '@/pages/authentication/ExternalProviders'
import { Users } from '@/pages/users/Users'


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
            )},
            { path: '/register', element: <Register/> },
        ],
    },
    {
        element: <ProtectedRoute />,
        children: [
            { path: '/dashboard', element: <DashboardLayout />,
                children: [
                    { index: true, element: <Dashboard/> },
                    { path: 'tenants', element: <Tenants/> },
                    { path: 'applications', element: <Applications/> },
                    { path: 'application/:id', element: <Application/>},
                    { path: 'external-providers', element: <ExternalProviders/> },
                    { path: 'users', element: <Users/> },
                    // { path: 'user/:id', element: <User/>},
                    { path: 'roles', element: <Roles/> },
                    // { path: 'role/:id', element: <Role/> },
                ],
            },
        ],
    },
    { path: '*', element: <NotFound/> },
])