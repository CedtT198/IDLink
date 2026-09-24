export function Copy({ className="", text=""}) {
    return(
        <button type="button" className={`p-0 mx-1 border-0 bg-transparent ${className}`} onClick={() => navigator.clipboard.writeText(text)}>
            <img src='/img/icons/copy.png' alt="Copy to clipboard picture" height={15} />
        </button>
    )
}