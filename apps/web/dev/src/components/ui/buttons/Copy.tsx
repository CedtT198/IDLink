export function Copy({ className="", text=""}) {
    return(
        <button type="button" className={`p-0 mx-2 border-0 bg-transparent ${className}`} onClick={() => navigator.clipboard.writeText(text)}>
            <i className="bx bx-copy text-primary" />
        </button>
    )
}