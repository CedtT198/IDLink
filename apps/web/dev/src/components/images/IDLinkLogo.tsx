import { Link } from "react-router-dom";

export function IDLinkLogo({ theme="light", height="125", className=""}) {
    return(
        <Link className="" to="/dashboard">
            <img src={`/img/logo/logo-${theme}.webp`} alt={`IDLink ${theme} logo`} className={className} height={height} />
        </Link>
    )
}