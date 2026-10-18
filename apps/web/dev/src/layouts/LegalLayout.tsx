import { useEffect, useRef, useState, type ReactNode } from "react";
import "./Legal.css";

type TocItem = { id: string; label: string };

type LegalLayoutProps = {
  children: ReactNode;
};

const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="var(--accent)" />
      <circle cx="14" cy="11.5" r="4" fill="#fff" />
      <path d="M12.2 15h3.6l1.2 7h-6z" fill="#fff" />
    </svg>
  );
}

export default function LegalLayout({ children }: LegalLayoutProps) {
  const contentRef = useRef<HTMLElement>(null);
  const [toc, setToc] = useState<TocItem[]>([]);
  const [active, setActive] = useState<string>("");
  const path =
    typeof window !== "undefined"
      ? window.location.pathname.replace(/\.html$/, "")
      : "";

  // Build the table of contents from the <h2> of the page
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;

    const heads = Array.from(root.querySelectorAll<HTMLHeadingElement>("h2"));
    const items: TocItem[] = heads.map((h, i) => {
      const id = slugify(h.textContent ?? "") || `section-${i + 1}`;
      h.id = id;
      return { id, label: h.textContent ?? "" };
    });
    setToc(items);
    setActive(items[0]?.id ?? "");

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" }
    );
    heads.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [children]);

  return (
    <div className="legal-page">
      <a className="skip" href="#content">Aller au contenu</a>

      <header className="legal-header">
        <div className="legal-header__inner">
          <a href="/" className="brand">
            <Logo />
            <span>IDLink</span>
          </a>
          <nav aria-label="Pages légales" className="legal-tabs">
            <a href="/terms" aria-current={path === "/terms" ? "page" : undefined}>
              Terms of Service
            </a>
            <a href="/privacy" aria-current={path === "/privacy" ? "page" : undefined}>
              Privacy Policy
            </a>
          </nav>
        </div>
      </header>

      <div className="legal-shell">
        <aside className="legal-toc">
          <details open>
            <summary>Sur cette page</summary>
            <ol>
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className={active === t.id ? "is-active" : ""}>
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        </aside>

        <main id="content" className="legal-content" ref={contentRef}>
          {children}
        </main>
      </div>

      <footer className="legal-footer">
        <span>IDLink est un projet de démonstration.</span>
        <a href="mailto:cedrictiavina426@gmail.com">cedrictiavina426@gmail.com</a>
      </footer>
    </div>
  );
}