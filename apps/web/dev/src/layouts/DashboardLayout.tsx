import { IDLinkLogo } from '@/components/images/IDLinkLogo';
import { LogoutButton } from '@/components/users/LogoutButton';
import LoadingScreen from '@/components/ui/loading/LoadingScreen';
import Sidebar from '@/components/ui/Sidebar';
import UserAvatar from '@/components/users/UserAvatar';
import { useAuthStore } from '@/store/auth-store';
import { useTenantStore } from '@/store/tenant-store';
import { Link, Outlet, useLocation, useMatches } from 'react-router-dom'
import { Tenants } from '@/pages/tenants/Tenants';
import Warning from '@/components/ui/Warning';
import { ErrorPage } from '@/pages/ErrorPage';
import './navbar-glass.css';
import '@/components/theme/dark-theme.css';
import { useState, useEffect } from 'react';
// import { ThemeToggle } from '@/components/theme/ThemeToggle';

export default function DashboardLayout() {

    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();

    // Applique la classe attendue par le CSS du template
    useEffect(() => {
        document.documentElement.classList.toggle('layout-menu-expanded', menuOpen);
        return () => document.documentElement.classList.remove('layout-menu-expanded');
    }, [menuOpen]);

    // Ferme le menu à chaque changement de page (mobile)
    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);


    
    const currentUser = useAuthStore((state) => state.user);
    const currentTenant = useTenantStore((state) => state.tenant);

    const loadUser = useAuthStore((state) => state.isLoading);
    const loadTenant = useTenantStore((state) => state.isLoading);

    const matches = useMatches();
    const fullWidth = matches.some((m) => (
        m.handle as { fullWidth?: boolean } | undefined
    )?.fullWidth);

    console.log(fullWidth);
    
    if (loadUser || loadTenant) return <LoadingScreen />;
    if (!currentUser) {
        return (
            <ErrorPage
                code="401"
                title="Unauthorized access"
                message="Please make sure you are logged in to access the dashboard."
            />
        );
    }
    if (!currentTenant) return (
        <div className="container-xxl flex-grow-1 mb-5 mt-5">
            <div className='px-xl-5'>
                <div className='px-xl-5'>
                    <div className='px-xl-5'>
                        <div className='px-xl-5'>
                            <div className='px-xl-5'>
                                <div className='alert alert-danger' role='alert'>
                                    In case you are new to IDLink, you can create your first tenant by clicking on the "Create" button. Then click on "Go to dashboard".
                                    Otherwise, please select a tenant from the list below to start the experience.
                                </div>
                                <Tenants firstTime={true}/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
    return (
        <div className="layout-wrapper layout-content-navbar">
            <div className="layout-container">
                {/* Menu */}
                <aside id="layout-menu" className="layout-menu menu-vertical menu bg-menu-theme">
                    <div className="">
                        <div className="text-center">
                            <IDLinkLogo height="75"/>
                        </div>

                        <button
                            type="button"
                            className="menu-link text-large ms-auto d-block d-xl-none border-0 bg-transparent"
                            onClick={() => setMenuOpen(false)}
                            aria-label="Fermer le menu"
                        >
                            <i className="bx bx-chevron-left bx-sm align-middle"></i>
                        </button>
                    </div>

                    <div className="menu-inner-shadow"></div>
                    
                    <li className="menu-header small">
                        <div>
                            <a
                                href="javascript:void(0);"
                                role="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                                className="d-flex align-items-center gap-2 p-2 rounded"
                            >
                                <div className="avatar avatar-sm flex-shrink-0">
                                    <span className="avatar-initial rounded bg-label-primary fw-bold">
                                        {currentTenant.name?.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div className="flex-grow-1 overflow-hidden lh-sm">
                                    <span className="d-block fw-semibold text-heading text-truncate dropdown-toggle">
                                        {currentTenant ? currentTenant.name : 'Choose tenant'}
                                    </span>
                                    <div className='d-flex'>
                                        <small className="text-success d-flex align-items-center">
                                            <i className="bx bxs-circle me-1" style={{ fontSize: 8 }}></i>
                                            Active
                                        </small>
                                    </div>
                                </div>
                                <i className="bx bx-chevron-down text-muted"></i>
                            </a>
                            <ul className="dropdown-menu dropdown-menu-end">
                                <li>
                                    <Link to="tenants" className="dropdown-item align-items-center">
                                        <i className="bx bx-transfer-alt me-2"></i>
                                        Switch tenant
                                    </Link>
                                </li>
                                <li>
                                    <Link to={`/dashboard/tenant/${currentTenant.idTenant}`} className="dropdown-item align-items-center">
                                        <i className="bx bx-cog me-2"></i>
                                        Tenant settings
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </li>

                    <Sidebar />
                    
                    {/* Bas de sidebar */}
                    <div className="mt-auto px-3 pb-3">
                        <Link to="/dashboard/subscription" className="card bg-label-warning border-0 text-decoration-none mb-3">
                            <div className="card-body p-3 d-flex align-items-center gap-2">
                                <i className="bx bxs-crown fs-4 text-warning"></i>
                                <div className="lh-sm">
                                    <span className="d-block fw-bold mb-0">Upgrade plan</span>
                                    <small>Unlock more features</small>
                                </div>
                            </div>
                        </Link>

                        <ul className="list-unstyled mb-0">
                            <li>
                                <Link to="feedback" className="ms-3 d-flex align-items-center gap-2 py-2 text-body text-decoration-none">
                                    <i className="bx bx-message-square-detail fs-5"></i>
                                    <span className="fw-medium">Give us feedback</span>
                                </Link>
                            </li>
                        </ul>
                    </div>
                </aside>
                {/* Menu */}

                {/* Layout container */}
                <div className="layout-page">
                    {/* Navbar */}
                    <nav className="layout-navbar navbar navbar-expand-xl align-items-center navbar-glass px-3 ps-xl-5 mb-1" id="layout-navbar">
                        <div className="layout-menu-toggle navbar-nav align-items-xl-center me-3 me-xl-0 d-xl-none">
                            <button
                                type="button"
                                className="nav-item nav-link px-0 me-xl-4 d-xl-none border-0 bg-transparent"
                                onClick={() => setMenuOpen((open) => !open)}
                                aria-label="Ouvrir le menu"
                            >
                                <i className="bx bx-menu bx-sm"></i>
                            </button>
                        </div>

                        <div className="d-flex align-items-center w-100 ps-xl-5 ms-xl-5" id="navbar-collapse">
                            <ul className="navbar-nav flex-row align-items-center ps-xl-5 ms-xl-5">
                                <li className="nav-item ps-xl-5">
                                    <Link to="" className="btn btn-sm btn-label-secondary d-flex align-items-center">
                                        <i className="bx bx-book-open me-1"></i>
                                        Documentation
                                    </Link>
                                </li>
                            </ul>

                            <ul className="navbar-nav flex-row align-items-center justify-content-center  ms-auto">
                                <li className="nav-item mx-2">
                                    {/* <ThemeToggle /> */}
                                </li>

                                <li className="nav-item d-md-block">
                                    <Link to="/dashboard/subscription" className="btn btn-sm btn-warning rounded-pill d-flex align-items-center">
                                        <i className="bx bxs-crown me-1"></i>
                                        Subscription
                                    </Link>
                                </li>
                                

                                {/* User */}
                                <li className="nav-item navbar-dropdown dropdown-user dropdown ms-2">
                                    <a className="nav-link dropdown-toggle hide-arrow d-flex align-items-center gap-2 p-0"
                                        href="javascript:void(0);"
                                        data-bs-toggle="dropdown"
                                    >
                                        <div className="avatar avatar-online">
                                            <UserAvatar email={currentUser.email} name={currentUser.name} avatarUrl={currentUser.avatarUrl} />
                                        </div>
                                        <div className="text-start lh-sm d-none d-lg-block">
                                            <span className="d-block fw-semibold text-heading my-0">
                                                <small className="text-muted my-0">{currentUser.email}</small>
                                            </span>
                                            <small className="badge rounded-pill bg-label-primary">Developer</small>
                                        </div>
                                    </a>
                                    <ul className="dropdown-menu dropdown-menu-end shadow">
                                        <li>
                                            <Link className="dropdown-item" to="me">
                                                <div className="d-flex align-items-center">
                                                    <div className="flex-shrink-0 me-3">
                                                        <div className="avatar avatar-online">
                                                            <UserAvatar email={currentUser.email} name={currentUser.name} avatarUrl={currentUser.avatarUrl} />
                                                        </div>
                                                    </div>
                                                    <div className="flex-grow-1">
                                                        <span className="fw-semibold d-block mb-0">{currentUser.firstName} {currentUser.name}</span>
                                                        <small className="text-primary">See profile</small>
                                                    </div>
                                                </div>
                                            </Link>
                                        </li>
                                        {/* <li>
                                            <Link className="dropdown-item d-flex align-items-center" to="me">
                                                <i className="bx bx-user me-2"></i>
                                                My profile
                                            </Link>
                                        </li> */}
                                        <li><div className="dropdown-divider"></div></li>
                                        <li><LogoutButton /></li>
                                    </ul>
                                </li>
                                {/* User */}
                            </ul>
                        </div>
                    </nav>
                    {/* Navbar */}

                    {/* Content wrapper */}
                    <div className="content-wrapper">
                        {/* Content */}
                        <div className={`${!fullWidth ? 'container-xxl' : ''} flex-grow-1 mb-5`}>
                            <div className='ps-xl-5'>
                                <div className='ps-xl-5'>
                                    <div className='ps-xl-5'>
                                        <div className='pt-5 ps-xl-5'>
                                            <div className='pt-5 ps-xl-5'>
                                                <div className='px-3 px-xl-5 mt-1'>
                                                    { !currentUser.emailVerified && (
                                                        <Warning
                                                            type="warning"
                                                            title="Email verification message"
                                                            text="Your email address has not been verified yet. 
                                                                We’ve sent a verification email to your inbox. Please check your email and follow the link to verify your address.
                                                                If not visible on the main box, please check your spam."
                                                                className='mb-4'
                                                        />
                                                    )}
                                                    <Outlet />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Content */}
                        <div className="content-backdrop fade"></div>
                    </div>
                    {/* Content wrapper */}
                </div>
                {/* Layout page */}
            </div>

            <div className="layout-overlay" onClick={() => setMenuOpen(false)} />
        </div>
    )
}