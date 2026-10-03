export function Spinner({text= "Loading...", color = "primary"}) {
    return(
        <div className={`spinner-border text-${color}`} role="status">
            <span className="visually-hidden">{text}</span>
        </div>
    )
}