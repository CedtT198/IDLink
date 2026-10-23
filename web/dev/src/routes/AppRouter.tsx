import { createBrowserRouter } from 'react-router-dom'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'
import { Login } from '@/pages/login/Login'
import { Register } from '@/pages/login/Register'
import { GettingStarted } from '@/pages/getting-started/GettingStarted'
import { NotFound } from '@/pages/NotFound'
import { Roles } from '@/pages/roles/Roles'
import { RequireSearchParams } from '@/components/login/RequireSearchParams'
import { LoginCallback } from '@/components/login/LoginCallback'
import { Applications } from '@/pages/applications/Applications'
import { Application } from '@/pages/applications/Application'
import { Tenants } from '@/pages/tenants/Tenants'
import { ExternalProviders } from '@/pages/authentication/ExternalProviders'
import { Users } from '@/pages/users/Users'
import { Security } from '@/pages/security/Security'
import { Logs } from '@/pages/logs/Logs'
import { Tenant } from '@/pages/tenants/Tenant'
import { Feedback } from '@/pages/feedback/Feedback'
import { MyProfile } from '@/pages/users/MyProfile'
import { User } from '@/pages/users/User'
import { LoginOverview } from '@/pages/end-user/login/LoginOverview'
import { LoginEditor } from '@/pages/end-user/login/LoginEditor'
import { EmailTemplate } from '@/pages/end-user/email-template/EmailTemplate'
import { Subscription } from '@/pages/subscription/Subscription'
import { ForgotPassword } from '@/pages/login/ForgotPassword'
import { ResetPassword } from '@/pages/login/ResetPassword'
import { GetAuthorization } from '@/components/login/GetAuthorization'
import { RequireLoginChallenge } from '@/components/login/RequireLoginChallenge'
import { Home } from '@/pages/Home'
import { Terms } from '@/pages/policy/Terms'
import { Privacy } from '@/pages/policy/Privacy'
import LegalLayout from '@/layouts/LegalLayout'
import Documentation from '@/pages/doc/Documentation'

export const router = createBrowserRouter([
    // { path: '/', element: <Navigate to="/dashboard" replace /> },
    { path: '/', element: <Home /> },
    { path: '/privacy', element: <LegalLayout><Privacy /></LegalLayout> },
    { path: '/terms', element: <LegalLayout><Terms /></LegalLayout> },
    {
        element: <AuthLayout />,
        children: [
            { path: '/login', element: <GetAuthorization/> },
            { path: '/auth', element:(
                <RequireLoginChallenge><Login/></RequireLoginChallenge>
            )},
            { path: '/login-callback', element: (
                <RequireSearchParams params={['code']} route="/login">
                    <LoginCallback/>
                </RequireSearchParams>
            )},
            { path: '/register', element: (
                <RequireLoginChallenge><Register/></RequireLoginChallenge>
            )},
            { path: '/forgot-password', element: <ForgotPassword/> },
            { path: '/reset-password', element: <ResetPassword/> },
        ],
    },
    {
        element: <ProtectedRoute />,
        children: [
            { path: '/dashboard', element: <DashboardLayout />,
                children: [
                    { index: true, element: <GettingStarted/> },
                    { path: 'tenants', element: <Tenants/> },
                    { path: 'tenant/:id', element: <Tenant/>},
                    { path: 'applications', element: <Applications/> },
                    { path: 'application/:id', element: <Application/>},
                    { path: 'external-providers', element: <ExternalProviders/> },
                    { path: 'users', element: <Users/> },
                    { path: 'user/:id', element: <User/>},
                    { path: 'me', element: <MyProfile/> },
                    { path: 'end-user-login/overview', element: <LoginOverview/> },
                    { path: 'end-user-login/edit', element: <LoginEditor/>, handle: { fullWidth: true } },
                    { path: 'email-template', element: <EmailTemplate/>, handle: { fullWidth: true } },
                    { path: 'roles', element: <Roles/> },
                    { path: 'subscription', element: <Subscription/> },
                    // { path: 'role/:id', element: <Role/> },
                    { path: 'docs', element: <Documentation/> },
                    { path: 'security', element: <Security/> },
                    { path: 'logs', element: <Logs/>, handle: { fullWidth: true } },
                    { path: 'feedback', element: <Feedback/> },
                ],
            },
        ],
    },
    // { path: '/', element: <GettingStarted /> },
    { path: '*', element: <NotFound/> },
])