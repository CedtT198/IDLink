import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/components/providers/ToastProvider";
import "@/components/end-user/branding.css";
import { FONT_OPTIONS, type BrandingBorders, type BrandingColors, type BrandingFonts } from "@/components/end-user/branding-theme";
import { isThemeDirty, useBrandingStore } from "@/components/end-user/branding-store";
import { LoginPreview, type PreviewForcedState } from "@/components/end-user/LoginPreview";

type TabId = "colors" | "fonts" | "borders";

const TABS: { id: TabId; label: string; icon: string }[] = [
    { id: "colors", label: "Colors", icon: "bx-palette" },
    { id: "fonts", label: "Fonts", icon: "bx-font" },
    { id: "borders", label: "Borders", icon: "bx-border-all" },
];

/* ------------------------------------------------------------------ */
/* Petits contrôles réutilisables                                      */
/* ------------------------------------------------------------------ */

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function ColorField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
    // On garde le texte saisi localement pour laisser taper une valeur incomplète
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
                />
            </div>
        </div>
    );
}

function RangeField({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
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

function Group({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="bre-group">
            <h3 className="bre-group-title">{title}</h3>
            {children}
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Panneaux de droite                                                  */
/* ------------------------------------------------------------------ */

function ColorsPanel() {
    const colors = useBrandingStore((s) => s.draft.colors);
    const update = useBrandingStore((s) => s.updateDraft);

    const field = (key: keyof BrandingColors, label: string) => (
        <ColorField id={`c-${key}`} label={label} value={colors[key]} onChange={(v) => update("colors", key, v)} />
    );

    return (
        <>
            <Group title="Buttons">
                {field("primaryButton", "Primary button")}
                {field("primaryButtonLabel", "Primary button label")}
                {field("secondaryButtonBorder", "Secondary button border")}
                {field("secondaryButtonLabel", "Secondary button label")}
            </Group>
            <Group title="Links and states">
                {field("links", "Links & focused components")}
                {field("baseFocus", "Base focus color")}
                {field("baseHover", "Base hover color")}
            </Group>
            <Group title="Text">
                {field("headerText", "Header")}
                {field("bodyText", "Body text")}
                {field("inputLabel", "Input labels & placeholders")}
                {field("inputText", "Input filled text")}
            </Group>
            <Group title="Widget and inputs">
                {field("widgetBackground", "Widget background")}
                {field("widgetBorder", "Widget border")}
                {field("inputBackground", "Input background")}
                {field("inputBorder", "Input border")}
                {field("readOnlyBackground", "Read-only background")}
            </Group>
            <Group title="Messages">
                {field("error", "Error")}
                {field("success", "Success")}
            </Group>
            <Group title="Page">
                {field("pageBackground", "Page background")}
            </Group>
        </>
    );
}

function FontsPanel() {
    const fonts = useBrandingStore((s) => s.draft.fonts);
    const update = useBrandingStore((s) => s.updateDraft);

    const range = (key: Exclude<keyof BrandingFonts, "family" | "linksStyle">, label: string, min: number, max: number) => (
        <RangeField id={`f-${key}`} label={label} value={fonts[key]} min={min} max={max} onChange={(v) => update("fonts", key, v)} />
    );

    return (
        <>
            <Group title="Font family">
                <div className="bre-field">
                    <label htmlFor="f-family">Font</label>
                    <select id="f-family" className="form-select" value={fonts.family} onChange={(e) => update("fonts", "family", e.target.value)}>
                        {FONT_OPTIONS.map((f) => (
                            <option key={f} value={f}>{f}</option>
                        ))}
                    </select>
                </div>
            </Group>
            <Group title="Sizes">
                {range("titleSize", "Title", 16, 40)}
                {range("bodySize", "Body text", 12, 18)}
                {range("buttonSize", "Buttons", 12, 20)}
                {range("inputLabelSize", "Input labels", 11, 18)}
                {range("linksSize", "Links", 12, 18)}
            </Group>
            <Group title="Links">
                <div className="bre-field">
                    <label htmlFor="f-linksStyle">Links style</label>
                    <select id="f-linksStyle" className="form-select" value={fonts.linksStyle} onChange={(e) => update("fonts", "linksStyle", e.target.value as BrandingFonts["linksStyle"])}>
                        <option value="normal">Normal</option>
                        <option value="underlined">Underlined</option>
                    </select>
                </div>
            </Group>
        </>
    );
}

function BordersPanel() {
    const borders = useBrandingStore((s) => s.draft.borders);
    const update = useBrandingStore((s) => s.updateDraft);

    const range = (key: Exclude<keyof BrandingBorders, "widgetShadow">, label: string, max: number) => (
        <RangeField id={`b-${key}`} label={label} value={borders[key]} min={0} max={max} onChange={(v) => update("borders", key, v)} />
    );

    return (
        <>
            <Group title="Buttons">
                {range("buttonRadius", "Button radius", 24)}
                {range("buttonBorderWidth", "Button border width", 4)}
            </Group>
            <Group title="Inputs">
                {range("inputRadius", "Input radius", 24)}
                {range("inputBorderWidth", "Input border width", 4)}
            </Group>
            <Group title="Widget">
                {range("widgetRadius", "Widget radius", 32)}
                {range("widgetBorderWidth", "Widget border width", 4)}
                <div className="form-check form-switch mb-3">
                    <input
                        id="b-shadow"
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        checked={borders.widgetShadow}
                        onChange={(e) => update("borders", "widgetShadow", e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor="b-shadow">Widget shadow</label>
                </div>
            </Group>
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function LoginEditor() {
    const navigate = useNavigate();
    const { setSuccess } = useToast();

    const saved = useBrandingStore((s) => s.saved);
    const draft = useBrandingStore((s) => s.draft);
    const discardDraft = useBrandingStore((s) => s.discardDraft);
    const resetDraftToDefaults = useBrandingStore((s) => s.resetDraftToDefaults);
    const publishDraft = useBrandingStore((s) => s.publishDraft);

    const [tab, setTab] = useState<TabId>("colors");
    const [forced, setForced] = useState<PreviewForcedState>(null);
    const [zoom, setZoom] = useState(1);
    const [menuOpen, setMenuOpen] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const dirty = isThemeDirty(saved, draft);

    // On repart du thème publié à chaque ouverture de l'éditeur
    useEffect(() => {
        discardDraft();
    }, [discardDraft]);

    // Ferme le menu Discard au clic extérieur
    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, []);

    const handlePublish = async () => {
        setIsPublishing(true);
        try {
            // TODO: await brandingApi.update(draft)
            publishDraft();
            setSuccess("Branding published.");
            navigate("/branding");
        } finally {
            setIsPublishing(false);
        }
    };

    const toggleForced = (s: Exclude<PreviewForcedState, null>) => setForced((cur) => (cur === s ? null : s));
    const clampZoom = (z: number) => Math.min(1.5, Math.max(0.5, Math.round(z * 100) / 100));

    return (
        <div>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-0">Update login theme</h1>
                </div>
                <div className="my-3">
                    <div className="d-flex">
                        <button type="button" className="btn btn-outline-dark mx-1" onClick={() => window.open("/login", "_blank")}>
                            ▷ Try
                        </button>

                        <div ref={menuRef} style={{ position: "relative" }}>
                            <button type="button" className="btn btn-outline-dark mx-1" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
                                Discard ▾
                            </button>
                            {menuOpen && (
                                <div className="bre-menu" role="menu">
                                    <button role="menuitem" onClick={() => { discardDraft(); setMenuOpen(false); }}>
                                        Discard changes
                                    </button>
                                    <button role="menuitem" onClick={() => { resetDraftToDefaults(); setMenuOpen(false); }}>
                                        Reset to defaults
                                    </button>
                                </div>
                            )}
                        </div>

                        <button type="button" className="btn btn-primary" disabled={!dirty || isPublishing} onClick={handlePublish}>
                            {isPublishing ? "Publishing..." : "Save and publish"}
                        </button>
                    </div>
                </div>
            </div>
            <p className="text-muted">Use a visual editor to personalize colors, fonts, and borders to match your brand.</p>
            <hr />
                    
            <div>
                <div className="bre-body">
                    {/* Onglets */}
                    <nav className="bre-nav" aria-label="Styles">
                        {TABS.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                className={`bre-tab${tab === t.id ? " is-active" : ""}`}
                                aria-current={tab === t.id ? "page" : undefined}
                                onClick={() => setTab(t.id)}
                            >
                                <i className={`bx ${t.icon}`} aria-hidden />
                                {t.label}
                            </button>
                        ))}
                    </nav>

                    {/* Canvas de preview */}
                    <main className="bre-canvas">
                        <div className="bre-stage">
                            <div className="bre-stage-inner" style={{ transform: `scale(${zoom})` }}>
                                <div>
                                    <p className="bre-stage-caption">Login</p>
                                    <div style={{ background: draft.colors.pageBackground, padding: 24, borderRadius: 12 }}>
                                        <LoginPreview theme={draft} variant="login" forcedState={forced} />
                                    </div>
                                </div>
                                <div>
                                    <p className="bre-stage-caption">Sign up</p>
                                    <div style={{ background: draft.colors.pageBackground, padding: 24, borderRadius: 12 }}>
                                        <LoginPreview theme={draft} variant="register" forcedState={forced} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bre-toolbar">
                            <span>Example screens for preview.</span>
                            <div className="bre-toolbar-right">
                                <button type="button" className={`bre-toggle${forced === "focus" ? " is-on" : ""}`} aria-pressed={forced === "focus"} onClick={() => toggleForced("focus")}>
                                    <span className="bre-toggle-box" /> Focus
                                </button>
                                <button type="button" className={`bre-toggle${forced === "hover" ? " is-on" : ""}`} aria-pressed={forced === "hover"} onClick={() => toggleForced("hover")}>
                                    <span className="bre-toggle-box" /> Hover
                                </button>
                                <span className="bre-sep" />
                                <button type="button" className="bre-zoom" aria-label="Reset zoom" onClick={() => setZoom(1)}>↔</button>
                                <button type="button" className="bre-zoom" aria-label="Zoom out" onClick={() => setZoom((z) => clampZoom(z - 0.1))}>−</button>
                                <button type="button" className="bre-zoom" aria-label="Zoom in" onClick={() => setZoom((z) => clampZoom(z + 0.1))}>+</button>
                            </div>
                        </div>
                    </main>

                    {/* Panneau de réglages */}
                    <aside className="bre-panel" aria-label={`${tab} settings`}>
                        <h2>{TABS.find((t) => t.id === tab)?.label}</h2>
                        {tab === "colors" && <ColorsPanel />}
                        {tab === "fonts" && <FontsPanel />}
                        {tab === "borders" && <BordersPanel />}
                    </aside>
                </div>
            </div>
        </div>
    );
}