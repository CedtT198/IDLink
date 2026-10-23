import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import "./tutorial.css";

export type TourPlacement = "top" | "bottom" | "left" | "right";

export interface TourStep {
    /** Sélecteur CSS de l'élément à mettre en avant (ex: '[data-tour="menu-logs"]').
     *  Sans cible, ou si elle est introuvable / hors écran : l'étape s'affiche au centre. */
    target?: string;
    title: string;
    text: ReactNode;
    /** Côté préféré de l'infobulle (change automatiquement s'il n'y a pas la place). */
    placement?: TourPlacement;
}

interface TourProps {
    steps: TourStep[];
    open: boolean;
    onClose: (reason: "finished" | "skipped") => void;
}

type Side = TourPlacement | "center";

interface Layout {
    spot: { top: number; left: number; width: number; height: number };
    tip: { top: number; left: number };
    side: Side;
    arrow: number;
}

const SPOT_PADDING = 6; // marge autour de l'élément mis en avant
const GAP = 16; // espace entre l'élément et l'infobulle
const MARGIN = 12; // marge minimale avec les bords de l'écran
const ARROW_INSET = 18; // distance minimale de la flèche aux coins de l'infobulle

const clamp = (value: number, min: number, max: number) =>
    Math.min(Math.max(value, min), Math.max(min, max));

function isInViewport(el: HTMLElement): boolean {
    const r = el.getBoundingClientRect();
    return (
        r.width > 0 &&
        r.height > 0 &&
        r.right > 0 &&
        r.bottom > 0 &&
        r.left < window.innerWidth &&
        r.top < window.innerHeight
    );
}

/** Fait défiler le conteneur de l'élément si celui-ci n'est pas entièrement visible. */
function revealTarget(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    if (r.top < MARGIN || r.bottom > window.innerHeight - MARGIN) {
        el.scrollIntoView({ block: "center" });
    }
}

function computeLayout(
    el: HTMLElement | null,
    tipW: number,
    tipH: number,
    preferred: TourPlacement
): Layout {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Pas de cible : tout est assombri et l'infobulle est centrée
    if (!el) {
        return {
            spot: { top: vh / 2, left: vw / 2, width: 0, height: 0 },
            tip: {
                top: Math.max(MARGIN, (vh - tipH) / 2),
                left: Math.max(MARGIN, (vw - tipW) / 2),
            },
            side: "center",
            arrow: 0,
        };
    }

    const r = el.getBoundingClientRect();
    const spot = {
        top: r.top - SPOT_PADDING,
        left: r.left - SPOT_PADDING,
        width: r.width + SPOT_PADDING * 2,
        height: r.height + SPOT_PADDING * 2,
    };

    const space: Record<TourPlacement, number> = {
        right: vw - (spot.left + spot.width),
        left: spot.left,
        bottom: vh - (spot.top + spot.height),
        top: spot.top,
    };
    const needed: Record<TourPlacement, number> = {
        right: tipW + GAP + MARGIN,
        left: tipW + GAP + MARGIN,
        bottom: tipH + GAP + MARGIN,
        top: tipH + GAP + MARGIN,
    };
    const fits = (s: TourPlacement) => space[s] >= needed[s];

    const order: TourPlacement[] = ["right", "bottom", "left", "top"];
    const side: TourPlacement = fits(preferred)
        ? preferred
        : order.find(fits) ?? [...order].sort((a, b) => space[b] - space[a])[0];

    const centerX = spot.left + spot.width / 2;
    const centerY = spot.top + spot.height / 2;

    let top: number;
    let left: number;
    if (side === "right") {
        left = spot.left + spot.width + GAP;
        top = centerY - tipH / 2;
    } else if (side === "left") {
        left = spot.left - GAP - tipW;
        top = centerY - tipH / 2;
    } else if (side === "bottom") {
        top = spot.top + spot.height + GAP;
        left = centerX - tipW / 2;
    } else {
        top = spot.top - GAP - tipH;
        left = centerX - tipW / 2;
    }

    left = clamp(left, MARGIN, vw - tipW - MARGIN);
    top = clamp(top, MARGIN, vh - tipH - MARGIN);

    const horizontal = side === "left" || side === "right";
    const arrow = horizontal
        ? clamp(centerY - top, ARROW_INSET, tipH - ARROW_INSET)
        : clamp(centerX - left, ARROW_INSET, tipW - ARROW_INSET);

    return { spot, tip: { top, left }, side, arrow };
}

/**
 * Tutoriel guidé : met en avant un élément de la page, affiche une infobulle
 * (Skip / Next) et bloque toute interaction avec le reste de l'interface.
 */
export function Tour({ steps, open, onClose }: TourProps) {
    const [index, setIndex] = useState(0);
    const [layout, setLayout] = useState<Layout | null>(null);

    const rootRef = useRef<HTMLDivElement>(null);
    const tipRef = useRef<HTMLDivElement>(null);
    const nextRef = useRef<HTMLButtonElement>(null);

    const step = steps[index];
    const isLast = index === steps.length - 1;

    const finish = useCallback(
        (reason: "finished" | "skipped") => {
            setIndex(0);
            setLayout(null);
            onClose(reason);
        },
        [onClose]
    );

    const next = useCallback(() => {
        if (isLast) finish("finished");
        else setIndex((i) => i + 1);
    }, [isLast, finish]);

    // Mesure la cible et l'infobulle, puis calcule leur position
    const measure = useCallback(() => {
        const tip = tipRef.current;
        if (!step || !tip) return;
        const el = step.target ? document.querySelector<HTMLElement>(step.target) : null;
        const target = el && isInViewport(el) ? el : null;
        setLayout(computeLayout(target, tip.offsetWidth, tip.offsetHeight, step.placement ?? "right"));
    }, [step]);

    // À l'ouverture et à chaque étape : amène la cible à l'écran puis positionne tout
    useLayoutEffect(() => {
        if (!open || !step) return;
        const el = step.target ? document.querySelector<HTMLElement>(step.target) : null;
        if (el) revealTarget(el);
        measure();
    }, [open, step, measure]);

    // Repositionne si la fenêtre change de taille ou si un conteneur défile
    useEffect(() => {
        if (!open) return;
        window.addEventListener("resize", measure);
        window.addEventListener("scroll", measure, true);
        return () => {
            window.removeEventListener("resize", measure);
            window.removeEventListener("scroll", measure, true);
        };
    }, [open, measure]);

    // Fond intouchable : empêche aussi le défilement à la molette / au doigt
    useEffect(() => {
        const root = rootRef.current;
        if (!open || !root) return;
        const stop = (e: Event) => e.preventDefault();
        root.addEventListener("wheel", stop, { passive: false });
        root.addEventListener("touchmove", stop, { passive: false });
        return () => {
            root.removeEventListener("wheel", stop);
            root.removeEventListener("touchmove", stop);
        };
    }, [open]);

    // Clavier : Échap = passer, → = suivant, Tab reste dans l'infobulle
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                finish("skipped");
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                next();
            } else if (e.key === "Tab") {
                const buttons = tipRef.current?.querySelectorAll<HTMLElement>("button");
                if (!buttons || buttons.length === 0) return;
                const first = buttons[0];
                const last = buttons[buttons.length - 1];
                const active = document.activeElement;
                if (!tipRef.current?.contains(active)) {
                    e.preventDefault();
                    first.focus();
                } else if (e.shiftKey && active === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && active === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
        document.addEventListener("keydown", onKeyDown, true);
        return () => document.removeEventListener("keydown", onKeyDown, true);
    }, [open, finish, next]);

    // Focus : sur "Next" à chaque étape, puis retour à l'élément d'origine à la fermeture
    useEffect(() => {
        if (open) nextRef.current?.focus({ preventScroll: true });
    }, [open, index]);

    useEffect(() => {
        if (!open) return;
        const previous = document.activeElement as HTMLElement | null;
        return () => previous?.focus?.({ preventScroll: true });
    }, [open]);

    if (!open || !step) return null;

    const tipStyle = {
        top: layout?.tip.top ?? 0,
        left: layout?.tip.left ?? 0,
        visibility: layout ? "visible" : "hidden",
        "--tour-arrow": `${layout?.arrow ?? 0}px`,
    } as CSSProperties;

    return createPortal(
        <div ref={rootRef} className="tour-root">
            {/* Capte tous les clics : rien dessous n'est utilisable */}
            <div className="tour-blocker" aria-hidden="true" />

            {/* Zone mise en avant (le reste de l'écran est assombri) */}
            <div
                className="tour-spot"
                aria-hidden="true"
                style={
                    layout
                        ? {
                              top: layout.spot.top,
                              left: layout.spot.left,
                              width: layout.spot.width,
                              height: layout.spot.height,
                          }
                        : { opacity: 0 }
                }
            />

            <div
                ref={tipRef}
                className={`tour-tip tour-tip--${layout?.side ?? "center"}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="tour-title"
                aria-describedby="tour-text"
                style={tipStyle}
            >
                <div className="tour-progress">
                    <span className="tour-count">
                        Step {index + 1} of {steps.length}
                    </span>
                    <span className="tour-dots" aria-hidden="true">
                        {steps.map((_, i) => (
                            <span
                                key={i}
                                className={`tour-dot ${i === index ? "is-active" : i < index ? "is-done" : ""}`}
                            />
                        ))}
                    </span>
                </div>

                <h3 id="tour-title" className="tour-title">
                    {step.title}
                </h3>
                <p id="tour-text" className="tour-text">
                    {step.text}
                </p>

                <div className="tour-actions">
                    {!isLast ? (
                        <button
                            type="button"
                            className="btn btn-label-secondary btn-sm"
                            onClick={() => finish("skipped")}
                        >
                            Skip tutorial
                        </button>
                    ) : (
                        <span />
                    )}
                    <button ref={nextRef} type="button" className="btn btn-primary btn-sm" onClick={next}>
                        {isLast ? "Finish" : "Next"}
                        <i className={`bx ${isLast ? "bx-check" : "bx-right-arrow-alt"} ms-1`} />
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}