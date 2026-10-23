import { useEffect, useState, type ReactNode } from "react";
import "@/components/end-user/branding.css";

export const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function ColorField({ id, label, value, disabled=false, onChange }: { id: string; label: string; value: string; disabled?: boolean; onChange: (v: string) => void }) {
    const [text, setText] = useState(value);
    useEffect(() => setText(value), [value]);
    const valid = HEX_RE.test(text);

    return (
        <div className="bre-field">
            <label htmlFor={id}>{label}</label>
            <div className={`bre-color${valid ? "" : " is-invalid"}`}>
                <input
                    type="color"
                    aria-label={`${label} color picker`}
                    value={HEX_RE.test(value) && value.length === 7 ? value : "#000000"}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={disabled}
                />
                <input
                    id={id}
                    type="text"
                    value={text}
                    maxLength={7}
                    spellCheck={false}
                    onChange={(e) => {
                        const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
                        setText(v);
                        if (HEX_RE.test(v)) onChange(v);
                    }}
                    onBlur={() => setText(value)}
                    disabled={disabled}
                />
            </div>
        </div>
    );
}

export function RangeField({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
    return (
        <div className="bre-field">
            <label htmlFor={id}>{label}</label>
            <div className="bre-range">
                <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} />
                <output htmlFor={id}>{value}px</output>
            </div>
        </div>
    );
}

export function TextField({ id, label, value, placeholder, onChange }: { id: string; label: string; value: string; placeholder?: string; onChange: (v: string) => void }) {
    return (
        <div className="bre-field">
            <label htmlFor={id}>{label}</label>
            <input id={id} type="text" className="form-control" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        </div>
    );
}

export function TextAreaField({ id, label, value, rows = 5, onChange }: { id: string; label: string; value: string; rows?: number; onChange: (v: string) => void }) {
    return (
        <div className="bre-field">
            <label htmlFor={id}>{label}</label>
            <textarea id={id} className="form-control" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
        </div>
    );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="bre-group">
            <h3 className="bre-group-title">{title}</h3>
            {children}
        </section>
    );
}
