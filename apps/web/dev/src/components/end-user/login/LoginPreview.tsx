import { useEffect, type CSSProperties } from "react";
import "@/components/end-user/branding.css";
import type { BrandingTheme } from "./branding-theme.model";
import { IDLinkLogo } from "../../images/IDLinkLogo";
import { GoogleSignin } from "../../identity-provider/GoogleSignin";

export type PreviewVariant = "login" | "register";
export type PreviewForcedState = "focus" | "hover" | null;

interface LoginPreviewProps {
    theme: BrandingTheme;
    variant?: PreviewVariant;
    forcedState?: PreviewForcedState;
}

/** Charge la police Google Fonts choisie (sans effet pour system-ui). */
function useGoogleFont(family: string) {
    useEffect(() => {
        if (family === "system-ui") return;
        const id = `gf-${family.replace(/\s+/g, "-")}`;
        if (document.getElementById(id)) return;
        const link = document.createElement("link");
        link.id = id;
        link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css2?family=${family.replace(/\s+/g, "+")}:wght@400;500;600;700&display=swap`;
        document.head.appendChild(link);
    }, [family]);
}

const EyeIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

export function LoginPreview({theme, variant = "login", forcedState = null}: LoginPreviewProps) {
    const { colors: c, fonts: f, borders: b } = theme;
    useGoogleFont(f.family);

    const vars = {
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

        "--lp-btn-r": `${b.buttonRadius}px`,
        "--lp-btn-bw": `${b.buttonBorderWidth}px`,
        "--lp-input-r": `${b.inputRadius}px`,
        "--lp-input-bw": `${b.inputBorderWidth}px`,
        "--lp-widget-r": `${b.widgetRadius}px`,
        "--lp-widget-bw": `${b.widgetBorderWidth}px`,
        "--lp-shadow": b.widgetShadow ? "0 8px 28px rgba(20, 20, 43, .14)" : "none",
    } as CSSProperties;

    const isLogin = variant === "login";
    const stateClass = forcedState ? ` lp--${forcedState}` : "";

    return (
        <div className={`lp${stateClass}`} style={vars}>
            <div className="app-brand m-0 justify-content-center">
                {/* <IDLinkLogo height="100" className="mb-2" /> */}
            </div>

            <h4 className="lp-title h4 mb-0">{isLogin ? "Welcome to IDLink" : "It starts here"}</h4>
            <p className="lp-sub text-muted">
                {isLogin
                    ? `Please sign-in to your account to start building your authentication.`
                    : `Make your app auth system in an hour!`}
            </p>

            {!isLogin && (
                <div className="lp-row">
                    <div className="lp-field">
                        <label className="lp-label">Name</label>
                        <input className="lp-input" placeholder="Your name" readOnly tabIndex={-1} />
                    </div>
                    <div className="lp-field">
                        <label className="lp-label">First name</label>
                        <input className="lp-input" placeholder="First name" readOnly tabIndex={-1} />
                    </div>
                </div>
            )}

            <div className="lp-field">
                <label className="lp-label">Email</label>
                <input className="lp-input" placeholder="Enter your email" readOnly tabIndex={-1} />
            </div>

            <div className="lp-field">
                <label className="lp-label">Password</label>
                <div className="lp-input-wrap">
                    <input className="lp-input" type="password" placeholder="••••••••" readOnly tabIndex={-1} style={{ paddingRight: 36 }} />
                    <span className="lp-eye"><EyeIcon /></span>
                </div>
            </div>

            {!isLogin && (
                <div className="lp-field">
                    <label className="lp-label">Confirm your password</label>
                    <div className="lp-input-wrap">
                        <input className="lp-input" type="password" placeholder="••••••••" readOnly tabIndex={-1} style={{ paddingRight: 36 }} />
                        <span className="lp-eye"><EyeIcon /></span>
                    </div>
                </div>
            )}

            {isLogin ? (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "4px 0 16px" }}>
                    <label className="lp-check" style={{ margin: 0 }}>
                        <input type="checkbox" tabIndex={-1} /> Remember me
                    </label>
                    <span className="lp-link">Forgot password?</span>
                </div>
            ) : (
                <label className="lp-check">
                    <input type="checkbox" tabIndex={-1} />
                    <span>I agree to the <span className="lp-link">privacy policy &amp; terms</span></span>
                </label>
            )}

            <button type="button" className="lp-btn lp-btn--primary" tabIndex={-1}>
                {isLogin ? "Sign in" : "Sign up"}
            </button>

            <div className="lp-divider">or</div>

            <GoogleSignin />

            <p className="lp-foot" style={{ textAlign: "center" }}>
                {isLogin ? "New on our platform? " : "Already have an account? "}
                <span className="lp-link">{isLogin ? "Create an account" : "Sign in instead"}</span>
            </p>
        </div>
    );
}