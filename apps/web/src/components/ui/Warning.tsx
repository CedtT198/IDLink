export default function Warning({type="warning", text=""}) { //type: warning | danger
    return(
        <div className={`alert alert-${type} d-flex`} role="alert">
            <div className="mx-1">
                <img src={`https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/${type}.png`} alt="" className="" height={25} />
            </div>
            <div className="ms-xl-5">
                <span className="fw-bold">Warning! </span>{text}
            </div>
        </div>
    )
}