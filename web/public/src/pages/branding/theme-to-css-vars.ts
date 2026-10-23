import type { CSSProperties } from "react";
import type { BrandingTheme } from "./branding-theme.model";

/**
 * Convertit un BrandingTheme en variables CSS (--lp-*), à poser sur un
 * conteneur (ex: le <div className="card"> de Login/Register). Le CSS de
 * `auth-theme.css` lit ensuite ces variables pour repeindre les classes
 * Bootstrap existantes (.card, .form-control, .btn-primary, ...).
 */
export function themeToCssVars(theme: BrandingTheme): CSSProperties {
    const { colors: c, fonts: f, borders: b } = theme;

    return {
        "--lp-font": f.family === "system-ui" ? "system-ui, sans-serif" : `'${f.family}', system-ui, sans-serif`,
        "--lp-title-size": `${f.titleSize}px`,
        "--lp-body-size": `${f.bodySize}px`,
        "--lp-btn-size": `${f.buttonSize}px`,
        "--lp-label-size": `${f.inputLabelSize}px`,
        "--lp-links-size": `${f.linksSize}px`,
        "--lp-links-deco": f.linksStyle === "underlined" ? "underline" : "none",

        "--lp-primary": c.primaryButton,
        "--lp-primary-label": c.primaryButtonLabel,
        "--lp-secondary-border": c.secondaryButtonBorder,
        "--lp-secondary-label": c.secondaryButtonLabel,
        "--lp-links": c.links,
        "--lp-focus": c.baseFocus,
        "--lp-hover": c.baseHover,
        "--lp-header": c.headerText,
        "--lp-body": c.bodyText,
        "--lp-label": c.inputLabel,
        "--lp-input-text": c.inputText,
        "--lp-widget-bg": c.widgetBackground,
        "--lp-widget-border": c.widgetBorder,
        "--lp-input-bg": c.inputBackground,
        "--lp-input-border": c.inputBorder,
        "--lp-error": c.error,
        "--lp-success": c.success,
        "--lp-page-bg": c.pageBackground,

        "--lp-btn-r": `${b.buttonRadius}px`,
        "--lp-btn-bw": `${b.buttonBorderWidth}px`,
        "--lp-input-r": `${b.inputRadius}px`,
        "--lp-input-bw": `${b.inputBorderWidth}px`,
        "--lp-widget-r": `${b.widgetRadius}px`,
        "--lp-widget-bw": `${b.widgetBorderWidth}px`,
        "--lp-shadow": b.widgetShadow ? "0 8px 28px rgba(20, 20, 43, .14)" : "none",
    } as CSSProperties;
}

/** Charge dynamiquement la police Google Fonts choisie (no-op pour system-ui). */
export function loadThemeFont(family: string) {
    if (family === "system-ui") return;
    const id = `gf-${family.replace(/\s+/g, "-")}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${family.replace(/\s+/g, "+")}:wght@400;500;600;700&display=swap`;
    document.head.appendChild(link);
}
