export function LogoutButton({className=''}) {
    const handleLogout = async () => {
        window.location.href = `${import.meta.env.VITE_API_URL}/developer/logout`;
    };

    return (
        <button className={`dropdown-item text-danger ${className}`} onClick={handleLogout}>
            <i className="menu-icon tf-icons bx bx-log-out" />
            <span className="align-middle">Log Out</span>
        </button>
    )
}