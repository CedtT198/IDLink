import { useCallback, useEffect, useRef, useState } from "react";
import { fill, type CodeBlockData, type QuickstartVariables } from "./Quickstarts";

/** Copie dans le presse-papiers et expose un état "copied" temporaire. */
export function useCopy(timeout = 1800) {
    const [copied, setCopied] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = useCallback(
        async (text: string) => {
            try {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                clearTimeout(timer.current);
                timer.current = setTimeout(() => setCopied(false), timeout);
            } catch {
                /* presse-papiers indisponible (contexte non sécurisé, permission refusée) */
            }
        },
        [timeout]
    );

    return { copied, copy };
}

interface Props {
    block: CodeBlockData;
    variables: QuickstartVariables;
}

export function CodeBlock({ block, variables }: Props) {
    const { copied, copy } = useCopy();
    const code = fill(block.code, variables);
    const highlight = new Set(block.highlight ?? []);

    return (
        <div className="qs-codeblock">
            <div className="qs-code-head">
                {block.kind === "terminal" ? (
                    <span className="qs-code-title qs-code-title--terminal">
                        <i className="bx bx-terminal" /> Terminal
                    </span>
                ) : (
                    <span className="qs-code-title">
                        <i className="bx bx-file" /> {block.filename ?? "file"}
                    </span>
                )}
                <button type="button" className="qs-copy" onClick={() => copy(code)}>
                    <i className={`bx ${copied ? "bx-check" : "bx-copy"}`} />
                    {copied ? "Copied" : "Copy"}
                </button>
            </div>
            <pre className="qs-code">
                <code>
                    {code.split("\n").map((line, i) => (
                        <span key={i} className={`qs-line ${highlight.has(i + 1) ? "is-hl" : ""}`}>
                            {line || " "}
                        </span>
                    ))}
                </code>
            </pre>
        </div>
    );
}