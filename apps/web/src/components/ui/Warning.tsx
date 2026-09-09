export default function Warning({text=""}) {
    return(
        <div className={`d-flex rounded col-12 col-xl-10 m-0`} role="alert">
            <div className="">
                <span className="fw-bold">Warning! </span>{text}
            </div>
        </div>
    )
}