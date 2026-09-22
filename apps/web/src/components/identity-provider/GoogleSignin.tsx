import { Link } from "react-router-dom";

export function GoogleSignin() {
    const params = new URLSearchParams(window.location.search);
    const loginChallenge = params.get('login_challenge');

    return(
        <Link to={`${import.meta.env.VITE_API_URL}/auth/google?login_challenge=${loginChallenge}`} className="btn btn-dark w-100 p-2">
            <img src="https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/brands/google.png" alt="google" className="me-3" height="25" />
            Continue with Google
        </Link>
    )
}