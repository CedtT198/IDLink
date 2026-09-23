import { IDLinkLogo } from '@/components/images/IDLinkLogo';
import { LogoutButton } from '@/components/users/LogoutButton';
import LoadingScreen from '@/components/ui/LoadingScreen';
import Sidebar from '@/components/ui/Sidebar';
import UserAvatar from '@/components/users/UserAvatar';
import { useAuthStore } from '@/store/auth-store';
import { useTenantStore } from '@/store/tenant-store';
import Dropdown from 'bootstrap/js/dist/dropdown';
// import { useEffect, useRef } from 'react';
import { Link, Outlet, useMatches } from 'react-router-dom'
import { Tenants } from '@/pages/tenants/Tenants';
import Warning from '@/components/ui/Warning';
import { ErrorPage } from '@/pages/ErrorPage';

export default function DashboardLayout() {
    const currentUser = useAuthStore((state) => state.user);
    const currentTenant = useTenantStore((state) => state.tenant);

    const loadUser = useAuthStore((state) => state.isLoading);
    const loadTenant = useTenantStore((state) => state.isLoading);
    
    // console.log(`from dash ${currentUser?.avatarUrl}`);
    // console.log(`from dash ${currentTenant}`);

    // const toggleRef = useRef(null);
    // const dropdownRef = useRef(null);

    // useEffect(() => {
    //     dropdownRef.current = new Dropdown(toggleRef.current);
    //     return () => dropdownRef.current?.dispose();
    // }, []);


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

                        <a href="javascript:void(0);" className="layout-menu-toggle menu-link text-large ms-auto d-block d-xl-none">
                            <i className="bx bx-chevron-left bx-sm align-middle"></i>
                        </a>
                    </div>

                    <div className="menu-inner-shadow"></div>
                    <li className="menu-header small">
                        <div>
                            <a className="" role='button' data-bs-toggle="dropdown" aria-expanded="false">
                                <span className={`fw-semibold d-block dropdown-toggle ${!currentTenant && 'text-danger'}`}>
                                    {currentTenant ? currentTenant.name : 'Choose tenant'}
                                </span>
                                <small className="badge rounded-pill bg-label-success ms-1">Active</small>
                            </a>
                            <ul className="dropdown-menu dropdown-menu-end">
                                <li>
                                    <Link to="tenants" className="dropdown-item align-items-center">
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/tenants.png' alt="" className="me-3" height={15} />
                                        <span className="align-middle">Tenants</span>
                                        {/* <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/external-link.png' alt="" className="" height={15} /> */}
                                    </Link>
                                </li>
                                <li>
                                    <Link to={`/dashboard/tenant/${currentTenant.idTenant}`} className="dropdown-item align-items-center">
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/setting.png' alt="" className="me-3" height={15} />
                                        <span className="align-middle">Settings</span>
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </li>

                    <Sidebar />
                    
                    <li className="menu-item ps-2 ">
                        <Link to='feedback' className="menu-link py-2">
                            <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/feedback.png' alt="" className="me-2" height={25} />
                            <div data-i18n='Give us feedback' className="fw-semibold">Give us feedback</div>
                        </Link>
                    </li>
                    <li className="menu-item ps-2 ">
                        <LogoutButton className='mb-5' />
                    </li>
                </aside>
                {/* Menu */}

                {/* Layout container */}
                <div className="layout-page">
                    {/* Navbar */}
                    <nav className="layout-navbar navbar navbar-expand-xl align-items-center bg-dark px-3 ps-xl-5 mb-1" id="layout-navbar">
                        <div className="layout-menu-toggle navbar-nav align-items-xl-center me-3 me-xl-0 d-xl-none">
                            <a className="nav-item nav-link px-0 me-xl-4" href="javascript:void(0)">
                                <i className="bx bx-menu bx-sm"></i>
                            </a>
                        </div>

                        <div className="d-flex align-items-center w-100 ps-xl-5 ms-xl-5" id="navbar-collapse">
                            <ul className="navbar-nav flex-row align-items-center ps-xl-5 ms-xl-5">
                                <li className="nav-item ps-xl-5">
                                    <Link to="" className="fw-semibold text-white d-flex align-items-center">
                                        <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/documentation-white.png" alt="" className="me-1" height={20}/>
                                        Documentation
                                    </Link>
                                </li>
                            </ul>

                            <ul className="navbar-nav flex-row align-items-center justify-content-center  ms-auto">
                                {/* Place this tag where you want the button to render.  */}
                                
                                <li className='nav-item mx-3'>
                                    <div className="align-items-center">
                                        <div className="d-flex align-items-center">
                                            <i className="bx bx-search fs-4 lh-0"></i>
                                            {/* <input type="text" className="form-control border-0 shadow-none" placeholder="Search..." aria-label="Search..."/> */}
                                        </div>
                                    </div>
                                </li>
                                
                                <li className="nav-item mx-1 bg-warning rounded px-2 py-1">
                                    <Link to="/dashboard/subscription" className='d-flex align-items-center d-block text-white fw-semibold'>
                                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/crown.png' alt="" className="mx-1" height={25} />
                                        Subscription
                                    </Link>
                                </li>
                                
                                {/* <li className="nav-item lh-1 me-3">
                                    <div>
                                        <label htmlFor="lang" className="form-label"></label>
                                        <select className="form-select" id="lang" aria-label="Default select example">
                                            <option selected></option>
                                            <option value="eng"></option>
                                        </select>
                                    </div>
                                </li> */}

                                {/* User */}
                                <li className="nav-item navbar-dropdown dropdown-user dropdown">
                                    <a className="nav-link dropdown-toggle hide-arrow" href="javascript:void(0);" data-bs-toggle="dropdown">
                                        <div className='d-flex p-1 justify-content-center align-items-center'>
                                            <div className='mx-1'>
                                                {currentUser.email}
                                            </div>
                                            <div className="avatar avatar-online mx-1">
                                                <UserAvatar email={currentUser.email} name={currentUser.name} avatarUrl={currentUser.avatarUrl} />
                                            </div>
                                        </div>
                                    </a>
                                    <ul className="dropdown-menu dropdown-menu-end">
                                        <li>
                                            <Link className="dropdown-item" to="me">
                                                <div className="d-flex">
                                                    <div className="flex-shrink-0 me-3">
                                                        <div className="avatar avatar-online">
                                                            <UserAvatar email={currentUser.email} name={currentUser.name} avatarUrl={currentUser.avatarUrl} />
                                                        </div>
                                                    </div>
                                                    <div className="flex-grow-1">
                                                        <span className="fw-semibold d-block">{currentUser.name} {currentUser.firstName}</span>
                                                        <div className='small'>
                                                            <small className="badge rounded-pill bg-secondary">{currentUser.roles ?? 'Developer'}</small>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </li>
                                        {/* <li>
                                            <Link className="dropdown-item" to="">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/user.png' alt="" className="ms-0 me-2" height={30} />
                                                <span className="align-middle">My Profile</span>
                                            </Link>
                                        </li> */}
                                        {/* <li>
                                            <a className="dropdown-item" href="#">
                                                <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/setting.png' alt="" className="me-3" height={20} />
                                                <span className="align-middle">Settings</span>
                                            </a>
                                        </li> */}
                                        {/* <li>
                                            <a className="dropdown-item" href="#">
                                                <span className="d-flex align-items-center align-middle">
                                                    <i className="flex-shrink-0 bx bx-credit-card me-2"></i>
                                                    <span className="flex-grow-1 align-middle">Billing</span>
                                                    <span className="flex-shrink-0 badge badge-center rounded-pill bg-danger w-px-20 h-px-20">4</span>
                                                </span>
                                            </a>
                                        </li> */}
                                        <li>
                                            <div className="dropdown-divider"></div>
                                        </li>
                                        <li>
                                            <LogoutButton />
                                        </li>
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

                        {/* Footer  */}
                        {/* <footer className="content-footer footer bg-footer-theme">
                            <div className="container-xxl d-flex flex-wrap justify-content-between py-2 flex-md-row flex-column">
                                <div className="mb-2 mb-md-0">
                                    ©
                                    <script>
                                        document.write(new Date().getFullYear());
                                    </script>
                                    , made with ❤️
                                </div>
                                <div>
                                    <a href="https://themeselection.com/demo/sneat-bootstrap-html-admin-template/documentation/" target="_blank" className="footer-link me-4">
                                        Documentation
                                    </a>
                                </div>
                            </div>  
                        </footer> */}
                        {/* Footer  */}

                        <div className="content-backdrop fade"></div>
                    </div>
                    {/* Content wrapper */}
                </div>
                {/* Layout page */}
            </div>

            {/* Overlay */}
            <div className="layout-overlay layout-menu-toggle"></div>
        </div>
    )
}