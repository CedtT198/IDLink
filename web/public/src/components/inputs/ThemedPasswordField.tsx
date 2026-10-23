import { useMemo, useState } from "react";

interface ThemedPasswordFieldProps {
    id: string;
    label?: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    /** Affiche la checklist de complexité sous le champ (utilisé pour l'inscription). */
    showRules?: boolean;
}

interface Rule {
    label: string;
    test: (v: string) => boolean;
}

const RULES: Rule[] = [
    { label: "At least 8 characters", test: (v) => v.length >= 8 },
    { label: "Lower case letters (a-z)", test: (v) => /[a-z]/.test(v) },
    { label: "Upper case letters (A-Z)", test: (v) => /[A-Z]/.test(v) },
    { label: "Numbers (0-9)", test: (v) => /[0-9]/.test(v) },
    { label: "Special characters (ex. !@#$)", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const EyeIcon = ({ off }: { off?: boolean }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {off ? (
            <>
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.6 18.6 0 0 1 4.22-5.06M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
            </>
        ) : (
            <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
            </>
        )}
    </svg>
);

/**
 * Champ password stylé avec les classes .lp-*, pour que le formulaire réel
 * (Login/Register) rende exactement comme LoginPreview dans l'éditeur.
 */
export function ThemedPasswordField({ id, label = "Password", value, onChange, placeholder = "••••••••", showRules = false }: ThemedPasswordFieldProps) {
    const [visible, setVisible] = useState(false);
    const results = useMemo(() => RULES.map((r) => ({ ...r, ok: r.test(value ?? "") })), [value]);

    return (
        <div className="lp-field">
            <label className="lp-label" htmlFor={id}>
                {label}
            </label>
            <div className="lp-input-wrap">
                <input
                    id={id}
                    className="lp-input"
                    type={visible ? "text" : "password"}
                    value={value ?? ""}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    style={{ paddingRight: 40 }}
                    required
                />
                <button
                    type="button"
                    className="lp-eye"
                    aria-label={visible ? "Hide password" : "Show password"}
                    onClick={() => setVisible((v) => !v)}
                >
                    <EyeIcon off={visible} />
                </button>
            </div>

            {showRules && (
                <ul className="lp-rules">
                    {results.map((r) => (
                        <li key={r.label} className={r.ok ? "is-ok" : undefined}>
                            {r.ok ? "✓" : "·"} {r.label}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
