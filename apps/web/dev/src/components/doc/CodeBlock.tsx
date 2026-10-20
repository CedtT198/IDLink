import { useRef, useState } from 'react';

interface CodeBlockProps {
  /** Name of the file to create (or "Terminal") */
  file: string;
  code: string;
}

type CopyState = 'idle' | 'done' | 'selected';

export default function CodeBlock({ file, code }: CodeBlockProps) {
  const [state, setState] = useState<CopyState>('idle');
  const codeRef = useRef<HTMLElement>(null);

  const reset = () => window.setTimeout(() => setState('idle'), 1800);

  const selectText = () => {
    if (!codeRef.current) return;
    const range = document.createRange();
    range.selectNodeContents(codeRef.current);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    setState('selected');
    reset();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code.trimEnd());
      setState('done');
      reset();
    } catch {
      selectText();
    }
  };

  const label = state === 'done' ? 'Copied' : state === 'selected' ? 'Selected' : 'Copy';

  return (
    <div className="gs-code">
      <div className="gs-code-head">
        <span className="gs-code-file">{file}</span>
        <button
          type="button"
          className={'gs-copy' + (state === 'done' ? ' gs-copy-done' : '')}
          onClick={copy}
        >
          {label}
        </button>
      </div>
      <pre>
        <code ref={codeRef}>{code.trimEnd()}</code>
      </pre>
    </div>
  );
}
