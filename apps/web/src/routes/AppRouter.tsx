import { createBrowserRouter } from 'react-router-dom'
import AuthLayout from '@/layouts/auth-layout'
import DashboardLayout from '@/layouts/dashboard-layout'
import ProtectedRoute from './ProtectedRoute'
import { Login } from '@/pages/auth/Login'
import { Register } from '@/pages/auth/Register'
import { Dashboard } from '@/pages/dashboard/Dashboard'
import { NotFound } from '@/pages/NotFound'
import { RolesList } from '@/pages/roles/RolesList'
import { UsersList } from '@/pages/users/UsersList'


export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <Login/> },
      { path: '/register', element: <Register/> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/', element: <Dashboard/> },
          { path: '/users', element: <UsersList/> },
          { path: '/roles', element: <RolesList/> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFound/> },
])