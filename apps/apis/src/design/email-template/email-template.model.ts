import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Modèle du template d'email (miroir de celui du frontend)            */
/* ------------------------------------------------------------------ */

/** Types de templates gérés (un seul pour l'instant) */
export const EMAIL_TEMPLATE_TYPE_DEVELOPER_SIGNUP = 'developer_signup';

export const EMAIL_FONTS = {
    'Public Sans': "'Public Sans', Arial, Helvetica, sans-serif",
    Inter: "'Inter', Arial, Helvetica, sans-serif",
    Roboto: "'Roboto', Arial, Helvetica, sans-serif",
    Arial: 'Arial, Helvetica, sans-serif',
    Verdana: 'Verdana, Geneva, sans-serif',
    'Trebuchet MS': "'Trebuchet MS', Helvetica, sans-serif",
    Georgia: "Georgia, 'Times New Roman', serif",
} as const;

export type EmailFont = keyof typeof EMAIL_FONTS;
const FONT_KEYS = Object.keys(EMAIL_FONTS) as [EmailFont, ...EmailFont[]];
const GOOGLE_FONTS: EmailFont[] = ['Public Sans', 'Inter', 'Roboto'];

const hexColor = z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, 'Must be a hex color like #1a2b3c.');

export const emailTemplateConfigSchema = z.strictObject({
    content: z.strictObject({
        // pas de saut de ligne dans l'objet (header injection)
        subject: z.string().min(1).max(200).regex(/^[^\r\n]+$/, 'Must be a single line.'),
        preheader: z.string().max(200),
        // vide = pas de logo, sinon URL https uniquement
        logoUrl: z
            .string()
            .max(500)
            .refine((v) => v === '' || /^https:\/\/[^\s"'<>]+$/i.test(v), 'Must be empty or a valid https URL.'),
        title: z.string().min(1).max(200),
        body: z.string().min(1).max(5000),
        buttonLabel: z.string().min(1).max(60),
        footer: z.string().max(1000),
    }),
    colors: z.strictObject({
        pageBackground: hexColor,
        headerBackground: hexColor,
        cardBackground: hexColor,
        cardBorder: hexColor,
        titleText: hexColor,
        bodyText: hexColor,
        mutedText: hexColor,
        buttonBackground: hexColor,
        buttonLabel: hexColor,
        links: hexColor,
    }),
    style: z.strictObject({
        family: z.enum(FONT_KEYS),
        titleSize: z.number().int().min(18).max(40),
        bodySize: z.number().int().min(12).max(18),
        containerWidth: z.number().int().min(400).max(700),
        cardRadius: z.number().int().min(0).max(32),
        buttonRadius: z.number().int().min(0).max(30),
        align: z.enum(['left', 'center']),
    }),
});

export type EmailTemplateConfig = z.infer<typeof emailTemplateConfigSchema>;

export const DEFAULT_EMAIL_TEMPLATE: EmailTemplateConfig = {
    content: {
        subject: 'Verify your IDLink account',
        preheader: 'Confirm your email address to activate your developer account.',
        logoUrl: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/logo/logo-light.png',
        title: 'Welcome to IDLink, {{firstName}}!',
        body:
            'Thanks for signing up. Please confirm your email address ({{email}}) to activate your developer account and start building your authentication.\n\n' +
            'This link will expire in 24 hours.',
        buttonLabel: 'Verify my email',
        footer: "If you didn't create an IDLink account, you can safely ignore this email.",
    },
    colors: {
        pageBackground: '#f5f5f9',
        headerBackground: '#ffffff',
        cardBackground: '#ffffff',
        cardBorder: '#e4e6ee',
        titleText: '#1e212a',
        bodyText: '#3d4048',
        mutedText: '#8592a3',
        buttonBackground: '#696cff',
        buttonLabel: '#ffffff',
        links: '#696cff',
    },
    style: {
        family: 'Public Sans',
        titleSize: 24,
        bodySize: 15,
        containerWidth: 560,
        cardRadius: 8,
        buttonRadius: 6,
        align: 'left',
    },
};

/** Variables remplaçables dans les textes : {{firstName}}, {{email}}... */
export type EmailVars = Record<string, string>;

/* ------------------------------------------------------------------ */
/* Rendu                                                               */
/* ------------------------------------------------------------------ */

const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const VAR_RE = /\{\{\s*(\w+)\s*\}\}/g;
const hasOwn = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** Remplace les {{variables}} connues dans un texte brut (objet, version texte). */
export function interpolate(text: string, vars: EmailVars): string {
    return text.replace(VAR_RE, (match, key: string) => (hasOwn(vars, key) ? vars[key] : match));
}

/** Échappe le texte pour le HTML puis remplace les {{variables}} (valeurs échappées aussi). */
function fill(text: string, vars: EmailVars): string {
    return esc(text).replace(VAR_RE, (match, key: string) => (hasOwn(vars, key) ? esc(vars[key]) : match));
}

const safeUrl = (u: string) => (/^https:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : '');

/** HTML complet de l'email (tables + styles inline pour la compatibilité des clients mail). */
export function renderEmailHtml(t: EmailTemplateConfig, vars: EmailVars): string {
    const { content: ct, colors: c, style: s } = t;
    const font = EMAIL_FONTS[s.family] ?? EMAIL_FONTS.Arial;
    const align = s.align;
    const logo = safeUrl(ct.logoUrl);
    const link = fill('{{verificationLink}}', vars);

    const fontLink = GOOGLE_FONTS.includes(s.family)
        ? `<link href="https://fonts.googleapis.com/css2?family=${s.family.replace(/\s+/g, '+')}:wght@400;500;600;700&amp;display=swap" rel="stylesheet">`
        : '';

    const paragraphs = fill(ct.body, vars)
        .split(/\n{2,}/)
        .filter((p) => p.trim() !== '')
        .map((p) => `<p style="margin:0 0 16px;">${p.replace(/\n/g, '<br>')}</p>`)
        .join('');

    const headerRow = logo
        ? `<tr><td align="${align}" style="background:${c.headerBackground};padding:28px 40px 12px;"><img src="${esc(logo)}" alt="" height="40" style="display:inline-block;height:40px;border:0;outline:none;"></td></tr>`
        : '';

    const footerRow =
        ct.footer.trim() === ''
            ? ''
            : `<tr><td style="padding:20px 40px 28px;border-top:1px solid ${c.cardBorder};font-family:${font};font-size:12px;line-height:18px;color:${c.mutedText};text-align:${align};">${fill(ct.footer, vars).replace(/\n/g, '<br>')}</td></tr>`;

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
${footerRow}
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** Version texte brut de l'email (pour les clients qui n'affichent pas le HTML). */
export function renderEmailText(t: EmailTemplateConfig, vars: EmailVars): string {
    const { content: ct } = t;
    return [
        interpolate(ct.title, vars),
        interpolate(ct.body, vars),
        `${interpolate(ct.buttonLabel, vars)}: ${vars.verificationLink ?? ''}`,
        interpolate(ct.footer, vars),
    ]
        .filter((part) => part.trim() !== '')
        .join('\n\n');
}