export function Spinner({text= "Loading...", color = "primary"}) {
    return(
        <div className={`spinner-border text-${color}`} style={{position: "relative", width: "100%", height: "75vh"}} role="status">
            <span className="visually-hidden">{text}</span>
        </div>
    )
}