export function LogoutButton({className=''}) {
    const handleLogout = async () => {
        window.location.href = `${import.meta.env.VITE_API_URL}/developer/logout`;
    };

    return (
        <button className={`dropdown-item text-danger ${className}`} onClick={handleLogout}>
            <img src='/img/sidebar/logout.png' alt="" className="me-3" height={20} />
            <span className="align-middle">Log Out</span>
        </button>
    )
}