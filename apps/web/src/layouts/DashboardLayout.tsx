import { Outlet } from 'react-router-dom'

export default function DashboardLayout() {
  return (
    <div className="layout-wrapper layout-content-navbar">
      <div className="layout-container">
        {/* Sidebar Sneat ici */}
        <div className="layout-page">
          {/* Navbar Sneat ici */}
          <div className="content-wrapper">
            <div className="container-xxl flex-grow-1 container-p-y">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}