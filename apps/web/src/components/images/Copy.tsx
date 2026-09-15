export function Copy({ className="", text=""}) {
    return(
        <button type="button" className={`p-0 mx-1 border-0 bg-transparent ${className}`} onClick={() => navigator.clipboard.writeText(text)}>
            <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/copy.png' alt="Copy to clipboard picture" height={15} />
        </button>
    )
}