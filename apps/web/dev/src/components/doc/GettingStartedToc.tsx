import { TOC, LANGUAGES } from '@/pages/doc/data';
import { useEffect, useState } from 'react';

interface TocProps {
  activeId: string;
}

const DESKTOP = '(min-width: 861px)';

export default function GettingStartedToc({ activeId }: TocProps) {
  const [open, setOpen] = useState<boolean>(() => window.matchMedia(DESKTOP).matches);

  // Always open on large screens, collapsible on phones
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const sync = () => setOpen(mq.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <nav className="gs-toc" aria-label="Table of contents">
      <p className="gs-brand">
        ID<span>Link</span>
      </p>
      <p className="gs-brand-sub">Integration docs</p>

      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>Contents</summary>

        <h2>Steps</h2>
        <ol>
          {TOC.map((entry) => (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                aria-current={activeId === entry.id ? 'true' : undefined}
              >
                <span className="gs-n">{entry.step ?? '·'}</span>
                {entry.label}
              </a>
            </li>
          ))}
        </ol>

        <h2>Languages</h2>
        <ul>
          {LANGUAGES.map((lang) =>
            lang.status === 'current' ? (
              <li key={lang.name}>
                <span className="gs-lang gs-lang-active" aria-current="page">
                  {lang.name} <span className="gs-tag">here</span>
                </span>
              </li>
            ) : (
              <li key={lang.name}>
                <span className="gs-lang gs-lang-soon">
                  {lang.name} <span className="gs-tag">soon</span>
                </span>
              </li>
            ),
          )}
        </ul>
      </details>
    </nav>
  );
}
