import { Link } from "react-router-dom";

export function IDLinkLogo({ theme="standard", height="125"}) {
    return(
        <Link className="" to={""}>
            <img src={`https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/logo/logo-${theme}.png`} alt={`IDLink ${theme} logo`} className="me-3" height={height} />
        </Link>
    )
}