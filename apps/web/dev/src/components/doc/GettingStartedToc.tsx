import { useEffect, useState } from 'react';

interface TocItem {
  id: string;
  label: string;
  step?: number;
}

interface LanguageItem {
  name: string;
  id?: string;
  status: 'available' | 'soon';
}

interface TocProps {
  activeId: string;
  toc: TocItem[];
  languages: LanguageItem[];
  /** Id of the language currently shown */
  lang: string;
  onLangChange: (id: any) => void;
}

const DESKTOP = '(min-width: 861px)';

export default function GettingStartedToc({ activeId, toc, languages, lang, onLangChange }: TocProps) {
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
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>Contents</summary>

        <h3>Steps</h3>
        <ol className='mb-3'>
          {toc.map((entry) => (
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
          {languages.map((item) => {
            if (item.status === 'soon' || !item.id) {
              return (
                <li key={item.name}>
                  <span className="gs-lang gs-lang-soon">
                    {item.name} <span className="gs-tag">soon</span>
                  </span>
                </li>
              );
            }
            const selected = item.id === lang;
            return (
              <li key={item.name}>
                <button
                  type="button"
                  className={'gs-lang gs-lang-btn' + (selected ? ' gs-lang-active' : '')}
                  aria-pressed={selected}
                  onClick={() => onLangChange(item.id)}
                >
                  {item.name}
                  {selected && <span className="gs-tag">here</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </details>
    </nav>
  );
}
