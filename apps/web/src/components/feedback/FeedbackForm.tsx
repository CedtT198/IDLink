import { useEffect, useState } from "react";
import type { UseFormRegister, UseFormHandleSubmit, SubmitHandler } from "react-hook-form";

/**
 * Feedback form.
 *
 * Keep whatever hook setup you already have above this component
 * (react-hook-form's useForm, your mutation, etc.) — this file only
 * replaces the JSX returned by the component. The bindings it expects
 * are the same ones from your original code:
 *   - register, handleSubmit  (react-hook-form)
 *   - submit                  (your submit handler)
 *   - isPending                (mutation/loading state)
 *   - rating                   (watched value of the rating field, e.g. via watch("rating"))
 *
 * If "rating" isn't already available in your component, add:
 *   const rating = watch("rating");
 * next to your existing register/handleSubmit destructuring.
 */

export interface FeedbackFormData {
    comment: string;
    email: string;
    rating: number;
}

interface FeedbackFormProps {
    register: UseFormRegister<FeedbackFormData>;
    handleSubmit: UseFormHandleSubmit<FeedbackFormData>;
    submit: SubmitHandler<FeedbackFormData>;
    isPending: boolean;
    rating: number | undefined;
}

interface Sentiment {
    max: number;
    label: string;
}

const SENTIMENTS: Sentiment[] = [
    { max: 2, label: "Very disappointing" },
    { max: 4, label: "Not great" },
    { max: 6, label: "Okay" },
    { max: 8, label: "Good" },
    { max: 10, label: "Excellent" },
];

function getSentiment(value: number | undefined): Sentiment {
    const v = value ?? 1;
    return SENTIMENTS.find((s) => v <= s.max) ?? SENTIMENTS[SENTIMENTS.length - 1];
}

/** 5-star display of a 1–10 rating (rating / 2), with half-star support. */
function StarRating({ value }: { value: number }) {
    const stars = value / 2;
    return (
        <div className="fb-stars" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => {
                const fill = Math.max(0, Math.min(1, stars - (i - 1))) * 100;
                return (
                    <span className="fb-star" key={i}>
                        <span className="fb-star-empty">★</span>
                        <span className="fb-star-fill" style={{ width: `${fill}%` }}>★</span>
                    </span>
                );
            })}
        </div>
    );
}

export default function FeedbackForm({ register, handleSubmit, submit, isPending, rating }: FeedbackFormProps) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        const t = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(t);
    }, []);

    const value = rating ?? 1;
    const percent = ((value - 1) / 9) * 100;
    const sentiment = getSentiment(value);

    return (
        <div className={`fb-page ${mounted ? "fb-mounted" : ""}`}>
            <div className="fb-card">
                <form className="fb-form" onSubmit={handleSubmit(submit)}>
                    <div className="fb-field">
                        <label htmlFor="comment" className="fb-label">
                            Comment <span className="fb-req">*</span>
                        </label>
                        <textarea
                            id="comment"
                            className="fb-textarea"
                            rows={4}
                            placeholder="Tell us what worked, or what didn't…"
                            {...register("comment", { required: true })}
                        />
                    </div>

                    <div className="fb-field">
                        <label htmlFor="email" className="fb-label">
                            Email <span className="fb-req">*</span>
                        </label>
                        <input
                            type="email"
                            id="email"
                            className="fb-input"
                            placeholder="you@example.com"
                            {...register("email", { required: true })}
                        />
                    </div>

                    <div className="fb-field">
                        <label htmlFor="rate" className="fb-label">
                            Rating <span className="fb-req">*</span>
                        </label>

                        <div className="fb-rating">
                            <div className="fb-rating-track-wrap">
                                <div
                                    className="fb-rating-fill"
                                    style={{ width: `${percent}%` }}
                                />
                                <input
                                    type="range"
                                    id="rate"
                                    className="fb-range"
                                    min="1"
                                    max="10"
                                    step="1"
                                    {...register("rating", { required: true, valueAsNumber: true })}
                                />
                                <div
                                    className="fb-bubble"
                                    style={{ left: `${percent}%` }}
                                >
                                    {value}
                                </div>
                            </div>
                            <div className="fb-rating-caption justify-content-between">
                                <div>
                                    <StarRating value={value} />
                                    <span className="fb-rating-word mx-2">{sentiment.label}</span>
                                </div>
                                <div>
                                    <span className="text-primary fw-bold">{value}/10</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="fb-submit" disabled={isPending}>
                        <span className={`fb-submit-label ${isPending ? "fb-fade-out" : ""}`}>
                            Submit
                        </span>
                        <span className={`fb-submit-loading ${isPending ? "fb-fade-in" : ""}`}>
                            <span className="fb-spinner" />
                            Sending…
                        </span>
                    </button>
                </form>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

                :root {
                    --fb-ink: #1c2230;
                    --fb-muted: #6b7280;
                    --fb-border: #e6e8ef;
                    --fb-blue: #009AFF ;
                    --fb-blue-dark: #009AFF ;
                    --fb-coral: #ff6b6b;
                    --fb-star: #f5a623;
                }

                .fb-page {
                    min-height: 100%;
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: flex-start;
                    padding: 48px 20px;
                    background: #ffffff;
                    font-family: 'Inter', system-ui, sans-serif;
                    color: var(--fb-ink);
                }

                .fb-card {
                    width: 100%;
                    max-width: 560px;
                    background: #ffffff;
                    opacity: 0;
                    transform: translateY(10px);
                    transition: opacity 0.45s cubic-bezier(.16,1,.3,1), transform 0.45s cubic-bezier(.16,1,.3,1);
                }
                .fb-mounted .fb-card {
                    opacity: 1;
                    transform: translateY(0);
                }

                .fb-form {
                    display: flex;
                    flex-direction: column;
                    gap: 22px;
                }

                .fb-field {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .fb-label {
                    font-size: 13.5px;
                    font-weight: 600;
                    color: var(--fb-ink);
                }
                .fb-req { color: var(--fb-coral); }

                .fb-textarea,
                .fb-input {
                    font-family: 'Inter', sans-serif;
                    font-size: 14.5px;
                    color: var(--fb-ink);
                    border: 1.5px solid var(--fb-border);
                    border-radius: 10px;
                    padding: 12px 14px;
                    background: #fbfbfd;
                    outline: none;
                    transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
                    resize: vertical;
                }
                .fb-textarea:focus,
                .fb-input:focus {
                    border-color: var(--fb-blue);
                    background: #ffffff;
                    box-shadow: 0 0 0 4px rgba(47,111,237,0.12);
                }

                /* Rating */
                .fb-rating { padding-top: 6px; }

                .fb-rating-track-wrap {
                    position: relative;
                    height: 40px;
                    display: flex;
                    align-items: center;
                }

                .fb-range {
                    -webkit-appearance: none;
                    appearance: none;
                    position: relative;
                    z-index: 2;
                    width: 100%;
                    height: 6px;
                    border-radius: 999px;
                    background: transparent;
                    cursor: pointer;
                }
                .fb-range::-webkit-slider-runnable-track {
                    height: 6px;
                    border-radius: 999px;
                    background: var(--fb-border);
                }
                .fb-range::-moz-range-track {
                    height: 6px;
                    border-radius: 999px;
                    background: var(--fb-border);
                }
                .fb-range::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    margin-top: -8px;
                    width: 22px;
                    height: 22px;
                    border-radius: 50%;
                    background: #ffffff;
                    border: 3px solid var(--fb-blue);
                    box-shadow: 0 2px 6px rgba(20,22,30,0.18);
                    transition: transform 0.15s ease;
                }
                .fb-range::-webkit-slider-thumb:active { transform: scale(1.15); }
                .fb-range::-moz-range-thumb {
                    width: 22px;
                    height: 22px;
                    border-radius: 50%;
                    background: #ffffff;
                    border: 3px solid var(--fb-blue);
                    box-shadow: 0 2px 6px rgba(20,22,30,0.18);
                }
                .fb-range:focus-visible::-webkit-slider-thumb {
                    box-shadow: 0 0 0 5px rgba(47,111,237,0.22);
                }

                .fb-rating-fill {
                    position: absolute;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    height: 6px;
                    border-radius: 999px;
                    background: linear-gradient(90deg, var(--fb-blue), var(--fb-coral));
                    pointer-events: none;
                    z-index: 1;
                    transition: width 0.08s linear;
                }

                .fb-bubble {
                    position: absolute;
                    top: -30px;
                    transform: translateX(-50%);
                    background: var(--fb-ink);
                    color: #fff;
                    font-size: 12.5px;
                    font-weight: 600;
                    padding: 4px 9px;
                    border-radius: 8px;
                    pointer-events: none;
                    white-space: nowrap;
                    transition: left 0.08s linear;
                }
                .fb-bubble::after {
                    content: "";
                    position: absolute;
                    bottom: -4px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 8px;
                    height: 8px;
                    background: var(--fb-ink);
                    clip-path: polygon(0 0, 100% 0, 50% 100%);
                }

                .fb-rating-caption {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-top: 14px;
                    font-size: 13px;
                }
                .fb-rating-word { color: var(--fb-muted); }

                .fb-stars {
                    display: inline-flex;
                    gap: 2px;
                    line-height: 1;
                }
                .fb-star {
                    position: relative;
                    display: inline-block;
                    font-size: 17px;
                    line-height: 1;
                }
                .fb-star-empty { color: var(--fb-border); }
                .fb-star-fill {
                    position: absolute;
                    top: 0;
                    left: 0;
                    overflow: hidden;
                    white-space: nowrap;
                    color: var(--fb-star);
                    transition: width 0.15s ease;
                }

                /* Submit */
                .fb-submit {
                    position: relative;
                    align-self: flex-start;
                    margin-top: 6px;
                    padding: 12px 26px;
                    border: none;
                    border-radius: 10px;
                    background: linear-gradient(135deg, var(--fb-blue), var(--fb-blue-dark));
                    color: #fff;
                    font-family: 'Inter', sans-serif;
                    font-weight: 600;
                    font-size: 14.5px;
                    cursor: pointer;
                    box-shadow: 0 1px 2px rgba(20,22,30,0.08), 0 8px 20px rgba(47,111,237,0.28);
                    transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    min-width: 132px;
                    height: 44px;
                }
                .fb-submit:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 2px 4px rgba(20,22,30,0.1), 0 12px 24px rgba(47,111,237,0.34);
                }
                .fb-submit:active:not(:disabled) { transform: translateY(0); }
                .fb-submit:disabled { cursor: default; opacity: 0.92; }

                .fb-submit-label,
                .fb-submit-loading {
                    position: absolute;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    opacity: 1;
                    transition: opacity 0.18s ease;
                }
                .fb-submit-loading { opacity: 0; }
                .fb-fade-out { opacity: 0; }
                .fb-fade-in { opacity: 1; }

                .fb-spinner {
                    width: 14px;
                    height: 14px;
                    border-radius: 50%;
                    border: 2px solid rgba(255,255,255,0.4);
                    border-top-color: #fff;
                    animation: fb-spin 0.7s linear infinite;
                }
                @keyframes fb-spin { to { transform: rotate(360deg); } }

                @media (prefers-reduced-motion: reduce) {
                    .fb-card, .fb-bubble, .fb-rating-fill, .fb-submit, .fb-star-fill { transition: none !important; }
                    .fb-spinner { animation: none !important; }
                }
            `}</style>
        </div>
    );
}