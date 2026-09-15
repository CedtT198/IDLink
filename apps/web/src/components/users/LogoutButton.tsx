export function LogoutButton({className=''}) {
    const handleLogout = async () => {
        window.location.href = `${import.meta.env.VITE_API_URL}/auth/logout`;
    };

    return (
        <button className={`dropdown-item text-danger ${className}`} onClick={handleLogout}>
            <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/sidebar/logout.png' alt="" className="me-3" height={20} />
            <span className="align-middle">Log Out</span>
        </button>
    )
}