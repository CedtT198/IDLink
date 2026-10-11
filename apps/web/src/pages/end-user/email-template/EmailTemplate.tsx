import { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/providers/ToastProvider";
import "@/components/end-user/branding.css";
import "@/components/end-user/email-template.css";
import { ColorField, Group, RangeField, TextAreaField, TextField } from "@/components/end-user/EditorControls";
import { isEmailTemplateDirty, useEmailTemplateStore } from "@/components/end-user/email-template/email-template.store";
import {
    EMAIL_FONT_OPTIONS,
    EMAIL_VARIABLES,
    SAMPLE_VARS,
    renderEmailHtml,
    type EmailColors,
    type EmailContent,
    type EmailFont,
    type EmailStyle,
} from "@/components/end-user/email-template/email-template.model";
import { useEmailTemplate, useSaveEmailTemplate } from "@/components/end-user/email-template/use-email-template";
import LoadingScreen from "@/components/ui/loading/LoadingScreen";

type TabId = "content" | "colors" | "style";
type Device = "desktop" | "mobile";

const TABS: { id: TabId; label: string; icon: string }[] = [
    { id: "content", label: "Content", icon: "bx-edit" },
    { id: "colors", label: "Colors", icon: "bx-palette" },
    { id: "style", label: "Style", icon: "bx-slider-alt" },
];

const DEVICE_WIDTH: Record<Device, number> = { desktop: 680, mobile: 375 };

function ContentPanel() {
    const content = useEmailTemplateStore((s) => s.draft.content);
    const update = useEmailTemplateStore((s) => s.updateDraft);

    const text = (key: keyof EmailContent, label: string, placeholder?: string) => (
        <TextField id={`ec-${key}`} label={label} value={content[key]} placeholder={placeholder} onChange={(v) => update("content", key, v)} />
    );

    return (
        <>
            <Group title="Message">
                {text("subject", "Subject")}
                {text("preheader", "Preview text")}
            </Group>
            <Group title="Header">
                {text("logoUrl", "Logo URL (https)", "https://...")}
            </Group>
            <Group title="Body">
                {text("title", "Title")}
                <TextAreaField id="ec-body" label="Text (blank line = new paragraph)" rows={7} value={content.body} onChange={(v) => update("content", "body", v)} />
            </Group>
            <Group title="Button">
                {text("buttonLabel", "Button label")}
            </Group>
            <Group title="Footer">
                <TextAreaField id="ec-footer" label="Footer text" rows={3} value={content.footer} onChange={(v) => update("content", "footer", v)} />
            </Group>
            <div className="ete-vars">
                Available variables (replaced when the email is sent):
                <ul>
                    {EMAIL_VARIABLES.map((v) => (
                        <li key={v.key}><code>{`{{${v.key}}}`}</code> — {v.description}</li>
                    ))}
                </ul>
            </div>
        </>
    );
}

function ColorsPanel() {
    const colors = useEmailTemplateStore((s) => s.draft.colors);
    const update = useEmailTemplateStore((s) => s.updateDraft);

    const field = (key: keyof EmailColors, label: string) => (
        <ColorField id={`ecol-${key}`} label={label} value={colors[key]} onChange={(v) => update("colors", key, v)} />
    );

    return (
        <>
            <Group title="Background">
                {field("pageBackground", "Page background")}
                {field("headerBackground", "Header background")}
                {field("cardBackground", "Card background")}
                {field("cardBorder", "Card border & dividers")}
            </Group>
            <Group title="Text">
                {field("titleText", "Title")}
                {field("bodyText", "Body text")}
                {field("mutedText", "Secondary text (footer)")}
                {field("links", "Links")}
            </Group>
            <Group title="Button">
                {field("buttonBackground", "Button background")}
                {field("buttonLabel", "Button label")}
            </Group>
        </>
    );
}

function StylePanel() {
    const style = useEmailTemplateStore((s) => s.draft.style);
    const update = useEmailTemplateStore((s) => s.updateDraft);

    const range = (key: Exclude<keyof EmailStyle, "family" | "align">, label: string, min: number, max: number) => (
        <RangeField id={`es-${key}`} label={label} value={style[key]} min={min} max={max} onChange={(v) => update("style", key, v)} />
    );

    return (
        <>
            <Group title="Font">
                <div className="bre-field">
                    <label htmlFor="es-family">Font</label>
                    <select id="es-family" className="form-select" value={style.family} onChange={(e) => update("style", "family", e.target.value as EmailFont)}>
                        {EMAIL_FONT_OPTIONS.map((f) => (
                            <option key={f} value={f}>{f}</option>
                        ))}
                    </select>
                </div>
                {range("titleSize", "Title size", 18, 40)}
                {range("bodySize", "Body size", 12, 18)}
            </Group>
            <Group title="Layout">
                {range("containerWidth", "Email width", 400, 700)}
                <div className="bre-field">
                    <label htmlFor="es-align">Text alignment</label>
                    <select id="es-align" className="form-select" value={style.align} onChange={(e) => update("style", "align", e.target.value as EmailStyle["align"])}>
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                    </select>
                </div>
            </Group>
            <Group title="Borders">
                {range("cardRadius", "Card radius", 0, 32)}
                {range("buttonRadius", "Button radius", 0, 30)}
            </Group>
        </>
    );
}


export function EmailTemplate() {
    const { setSuccess } = useToast();

    const saved = useEmailTemplateStore((s) => s.saved);
    const draft = useEmailTemplateStore((s) => s.draft);
    const discardDraft = useEmailTemplateStore((s) => s.discardDraft);
    const resetDraftToDefaults = useEmailTemplateStore((s) => s.resetDraftToDefaults);
    const publishDraft = useEmailTemplateStore((s) => s.publishDraft);

    const { isLoading, isError, refetch } = useEmailTemplate();
    const { save, isSaving } = useSaveEmailTemplate();
    
    const [tab, setTab] = useState<TabId>("content");
    const [device, setDevice] = useState<Device>("desktop");
    const [menuOpen, setMenuOpen] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const dirty = isEmailTemplateDirty(saved, draft);
    const html = useMemo(() => renderEmailHtml(draft, SAMPLE_VARS), [draft]);

    // useEffect(() => {
    //     discardDraft();
    // }, [discardDraft]);

    // Ferme le menu Discard au clic extérieur
    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, []);

    const handlePublish = async () => {
        save(draft, () => {
            publishDraft();
            setSuccess("Email template published.");
        });
    };

    if (isLoading) return <LoadingScreen />;
    if (isError) {
        return (
            <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
                <span>Couldn't load your email template, so editing is disabled to avoid overwriting it.</span>
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => refetch()}>Retry</button>
            </div>
        );
    }
    return (
        <div>
            <div className="d-xl-flex justify-content-between align-items-center">
                <div>
                    <h1 className="text-dark mb-0">Email template</h1>
                </div>
                <div className="my-3">
                    <div className="d-flex">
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

                        <button type="button" className="d-flex align-items-center btn btn-primary" disabled={!dirty || isPublishing} onClick={handlePublish}>
                            <i className="bx bx-save me-2" />
                            {isPublishing ? "Publishing..." : "Save and publish"}
                        </button>
                    </div>
                </div>
            </div>
            <p className="text-muted">Customize the email sent to a developer's address when they sign up: content, colors and style.</p>
            <hr />

            <div className="bre-body">
                {/* Onglets */}
                <nav className="bre-nav" aria-label="Email settings">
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

                {/* Aperçu */}
                <main className="bre-canvas">
                    <div className="ete-stage">
                        <div className="ete-device" style={{ width: DEVICE_WIDTH[device] }}>
                            <div className="ete-meta">
                                <div><strong>To:</strong> {SAMPLE_VARS.email}</div>
                                <div><strong>Subject:</strong> {draft.content.subject}</div>
                            </div>
                            <iframe className="ete-frame" title="Email preview" srcDoc={html} sandbox="" />
                        </div>
                    </div>

                    <div className="bre-toolbar">
                        <span>Email sent to the user preview</span>
                        <div className="bre-toolbar-right">
                            <button type="button" className={`bre-toggle${device === "desktop" ? " is-on" : ""}`} aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>
                                <span className="bre-toggle-box" /> Desktop
                            </button>
                            <button type="button" className={`bre-toggle${device === "mobile" ? " is-on" : ""}`} aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>
                                <span className="bre-toggle-box" /> Mobile
                            </button>
                        </div>
                    </div>
                </main>

                {/* Panneau de réglages */}
                <aside className="bre-panel" aria-label={`${tab} settings`}>
                    <h2>{TABS.find((t) => t.id === tab)?.label}</h2>
                    {tab === "content" && <ContentPanel />}
                    {tab === "colors" && <ColorsPanel />}
                    {tab === "style" && <StylePanel />}
                </aside>
            </div>
        </div>
    );
}
