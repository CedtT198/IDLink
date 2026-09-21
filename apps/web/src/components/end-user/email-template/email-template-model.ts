/* ------------------------------------------------------------------ */
/* Modèle du template de l'email envoyé au développeur qui s'inscrit   */
/* ------------------------------------------------------------------ */

export interface EmailContent {
    subject: string;
    /** Texte d'aperçu affiché par les clients mail à côté de l'objet */
    preheader: string;
    /** URL https de l'image du logo (vide = pas de logo) */
    logoUrl: string;
    title: string;
    body: string;
    buttonLabel: string;
    footer: string;
}

export interface EmailColors {
    pageBackground: string;
    headerBackground: string;
    cardBackground: string;
    cardBorder: string;
    titleText: string;
    bodyText: string;
    mutedText: string;
    buttonBackground: string;
    buttonLabel: string;
    links: string;
}

export const EMAIL_FONTS = {
    "Public Sans": "'Public Sans', Arial, Helvetica, sans-serif",
    "Inter": "'Inter', Arial, Helvetica, sans-serif",
    "Roboto": "'Roboto', Arial, Helvetica, sans-serif",
    "Arial": "Arial, Helvetica, sans-serif",
    "Verdana": "Verdana, Geneva, sans-serif",
    "Trebuchet MS": "'Trebuchet MS', Helvetica, sans-serif",
    "Georgia": "Georgia, 'Times New Roman', serif",
} as const;

export type EmailFont = keyof typeof EMAIL_FONTS;
export const EMAIL_FONT_OPTIONS = Object.keys(EMAIL_FONTS) as EmailFont[];
const GOOGLE_FONTS: EmailFont[] = ["Public Sans", "Inter", "Roboto"];

export interface EmailStyle {
    family: EmailFont;
    titleSize: number;
    bodySize: number;
    containerWidth: number;
    cardRadius: number;
    buttonRadius: number;
    align: "left" | "center";
}

export interface EmailTemplate {
    content: EmailContent;
    colors: EmailColors;
    style: EmailStyle;
}

export const DEFAULT_EMAIL_TEMPLATE: EmailTemplate = {
    content: {
        subject: "Verify your IDLink account",
        preheader: "Confirm your email address to activate your developer account.",
        logoUrl: "https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/logo/logo-light.png",
        title: "Welcome to IDLink, {{firstName}}!",
        body:
            "Thanks for signing up. Please confirm your email address ({{email}}) to activate your developer account and start building your authentication.\n\n" +
            "This link will expire in 24 hours.",
        buttonLabel: "Verify my email",
        footer: "If you didn't create an IDLink account, you can safely ignore this email.",
    },
    colors: {
        pageBackground: "#f5f5f9",
        headerBackground: "#ffffff",
        cardBackground: "#ffffff",
        cardBorder: "#e4e6ee",
        titleText: "#1e212a",
        bodyText: "#3d4048",
        mutedText: "#8592a3",
        buttonBackground: "#696cff",
        buttonLabel: "#ffffff",
        links: "#696cff",
    },
    style: {
        family: "Public Sans",
        titleSize: 24,
        bodySize: 15,
        containerWidth: 560,
        cardRadius: 8,
        buttonRadius: 6,
        align: "left",
    },
};

/** Variables utilisables dans les textes : {{firstName}}, {{email}}... */
export const EMAIL_VARIABLES: { key: string; description: string }[] = [
    { key: "firstName", description: "Developer first name" },
    { key: "name", description: "Developer last name" },
    { key: "email", description: "Developer email address" },
    { key: "verificationLink", description: "Email verification link" },
];

/** Valeurs d'exemple utilisées pour l'aperçu */
export const SAMPLE_VARS: Record<string, string> = {
    firstName: "Alex",
    name: "Morgan",
    email: "john.doe@mail.com",
    verificationLink: "https://idlink.com/verify-email?token=sample-token",
};

/* ------------------------------------------------------------------ */
/* Génération du HTML                                                  */
/* ------------------------------------------------------------------ */

const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Échappe le texte puis remplace les {{variables}} connues (les autres restent telles quelles). */
function fill(text: string, vars?: Record<string, string>): string {
    const escaped = esc(text);
    if (!vars) return escaped;
    return escaped.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key: string) =>
        Object.prototype.hasOwnProperty.call(vars, key) ? esc(vars[key]) : match,
    );
}

const safeUrl = (u: string) => (/^https:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : "");

/**
 * Produit le HTML complet de l'email (tables + styles inline pour la compatibilité
 * avec les clients mail). Sans `vars`, les {{variables}} sont conservées : c'est la
 * version à envoyer au backend. Avec `vars`, on obtient l'aperçu.
 */
export function renderEmailHtml(t: EmailTemplate, vars?: Record<string, string>): string {
    const { content: ct, colors: c, style: s } = t;
    const font = EMAIL_FONTS[s.family] ?? EMAIL_FONTS["Arial"];
    const align = s.align;
    const logo = safeUrl(ct.logoUrl);
    const link = fill("{{verificationLink}}", vars);

    const fontLink = GOOGLE_FONTS.includes(s.family)
        ? `<link href="https://fonts.googleapis.com/css2?family=${s.family.replace(/\s+/g, "+")}:wght@400;500;600;700&amp;display=swap" rel="stylesheet">`
        : "";

    const paragraphs = fill(ct.body, vars)
        .split(/\n{2,}/)
        .filter((p) => p.trim() !== "")
        .map((p) => `<p style="margin:0 0 16px;">${p.replace(/\n/g, "<br>")}</p>`)
        .join("");

    const headerRow = logo
        ? `<tr><td align="${align}" style="background:${c.headerBackground};padding:28px 40px 12px;"><img src="${esc(logo)}" alt="" height="40" style="display:inline-block;height:40px;border:0;outline:none;"></td></tr>`
        : "";

    const footerText = ct.footer.trim() === "" ? "" : `<tr><td style="padding:20px 40px 28px;border-top:1px solid ${c.cardBorder};font-family:${font};font-size:12px;line-height:18px;color:${c.mutedText};text-align:${align};">${fill(ct.footer, vars).replace(/\n/g, "<br>")}</td></tr>`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>${fill(ct.subject, vars)}</title>
${fontLink}
</head>
<body style="margin:0;padding:0;background:${c.pageBackground};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${fill(ct.preheader, vars)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.pageBackground};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="${s.containerWidth}" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:${s.containerWidth}px;background:${c.cardBackground};border:1px solid ${c.cardBorder};border-radius:${s.cardRadius}px;overflow:hidden;">
${headerRow}
<tr><td style="padding:24px 40px 8px;font-family:${font};text-align:${align};">
<h1 style="margin:0 0 16px;font-size:${s.titleSize}px;line-height:1.3;font-weight:700;color:${c.titleText};">${fill(ct.title, vars)}</h1>
<div style="font-size:${s.bodySize}px;line-height:1.6;color:${c.bodyText};">${paragraphs}</div>
</td></tr>
<tr><td align="${align}" style="padding:8px 40px 24px;">
<a href="${link}" target="_blank" style="display:inline-block;padding:12px 28px;font-family:${font};font-size:${s.bodySize}px;font-weight:600;text-decoration:none;color:${c.buttonLabel};background:${c.buttonBackground};border-radius:${s.buttonRadius}px;">${fill(ct.buttonLabel, vars)}</a>
</td></tr>
<tr><td style="padding:0 40px 24px;font-family:${font};font-size:12px;line-height:18px;color:${c.mutedText};text-align:${align};">
Or copy and paste this link into your browser:<br>
<a href="${link}" target="_blank" style="color:${c.links};word-break:break-all;">${link}</a>
</td></tr>
${footerText}
</table>
</td></tr>
</table>
</body>
</html>`;
}
