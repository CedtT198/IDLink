import { Link } from "react-router-dom";

export function GoogleSignin() {
    const params = new URLSearchParams(window.location.search);
    const loginChallenge = params.get('login_challenge');

    return(
        <Link
            to={`${import.meta.env.VITE_API_URL}/auth/public/google?login_challenge=${loginChallenge}`}
            className="btn btn-dark w-100 p-2 my-1 d-flex align-items-center justify-content-center"
        >
            <img src="/img/icons/brands/google.png" alt="google" className="me-3" height="25" />
            Continue with Google
        </Link>
    )
}