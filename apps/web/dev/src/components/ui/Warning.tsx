export default function Warning({className="", type="info", title="", text=""}) {
    return(
        <div className={`alert alert-${type} ${className}`}>
            <p className="mb-0 ms-2 fw-bold">{title}</p>
            <p className="mb-2 ms-2">{text}</p>
        </div>
    )
}