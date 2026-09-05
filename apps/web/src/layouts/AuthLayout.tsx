import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="container-xxl">
        <div className="authentication-wrapper authentication-basic container-p-y">
            <div className="authentication-inner">
                <Outlet />
            </div>
        </div>
    </div>
  )
}