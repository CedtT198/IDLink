import { useState } from "react";
import { CodeBlock, useCopy } from "./Codeblock";
import { TechIcon } from "./TechnologyPicker";
import {
    defaultPrompt,
    fill,
    type QuickstartStep,
    type QuickstartVariables,
    type Technology,
} from "./Quickstarts";

interface Props {
    tech: Technology;
    variables: QuickstartVariables;
    origin: string;
    onOriginChange: (origin: string) => void;
    onBack: () => void;
    onOpenSettings?: () => void;
}

type Mode = "integrate" | "sample";

function StepList({ steps, variables }: { steps: QuickstartStep[]; variables: QuickstartVariables }) {
    return (
        <ol className="qs-steps">
            {steps.map((step, i) => (
                <li key={i} className="qs-step">
                    <span className="qs-step-num">{i + 1}</span>
                    <div className="qs-step-body">
                        <h6 className="mb-1 text-dark">{fill(step.title, variables)}</h6>
                        {step.description && (
                            <p className="text-muted mb-2">{fill(step.description, variables)}</p>
                        )}
                        {step.bullets && (
                            <>
                                <p className="mb-1 small text-dark">Required props:</p>
                                <ul className="qs-bullets">
                                    {step.bullets.map((b) => (
                                        <li key={b.code}>
                                            <code>{b.code}</code> : {fill(b.text, variables)}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                        {step.blocks?.map((block, j) => (
                            <CodeBlock key={j} block={block} variables={variables} />
                        ))}
                    </div>
                </li>
            ))}
        </ol>
    );
}

export function QuickstartDetail({ tech, variables, origin, onOriginChange, onBack, onOpenSettings }: Props) {
    const [mode, setMode] = useState<Mode>("integrate");
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(origin);
    const [showPrompt, setShowPrompt] = useState(false);
    const { copied, copy } = useCopy();

    const prompt = fill(tech.aiPrompt ?? defaultPrompt(tech), variables);

    const startEdit = () => {
        setDraft(origin);
        setEditing(true);
    };
    const saveOrigin = () => {
        onOriginChange(draft.trim().replace(/\/+$/, ""));
        setEditing(false);
    };

    return (
        <div>
            <button type="button" className="qs-back" onClick={onBack}>
                <i className="bx bx-arrow-back" /> Change Technology
            </button>

            <div className="d-flex align-items-center gap-3 mt-3 mb-4">
                <TechIcon name={tech.name} icon={tech.icon} bg={tech.iconBg} fit={tech.iconFit} />
                <h4 className="mb-0 text-dark">{tech.name} Quickstart</h4>
            </div>

            <div className="qs-panel">
                {/* Segmented control */}
                <div className="qs-segment" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "integrate"}
                        className={mode === "integrate" ? "is-active" : ""}
                        onClick={() => setMode("integrate")}
                    >
                        Integrate into your application
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "sample"}
                        className={mode === "sample" ? "is-active" : ""}
                        onClick={() => setMode("sample")}
                    >
                        Run the sample application
                    </button>
                </div>

                {mode === "integrate" && (
                    <>
                        {/* Required configuration */}
                        <h5 className="mt-4 mb-3 text-dark">Required Configuration</h5>
                        <div className="qs-config">
                            <div className="qs-config-item">
                                <span className={`qs-check ${origin ? "is-done" : ""}`}>
                                    {origin && <i className="bx bx-check" />}
                                </span>
                                <p className="fw-semibold small mb-1 text-dark">Enter your application origin</p>
                                {editing ? (
                                    <div className="d-flex align-items-center gap-2">
                                        <input
                                            autoFocus
                                            type="url"
                                            className="form-control form-control-sm qs-origin-input"
                                            placeholder="https://your-app.com"
                                            value={draft}
                                            onChange={(e) => setDraft(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    saveOrigin();
                                                }
                                                if (e.key === "Escape") setEditing(false);
                                            }}
                                        />
                                        <button type="button" className="btn btn-sm btn-primary" onClick={saveOrigin}>
                                            Save
                                        </button>
                                        <button type="button" className="btn btn-sm btn-label-secondary" onClick={() => setEditing(false)}>
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <p className="small text-muted mb-0">
                                        Your application origin:{" "}
                                        <code className="qs-inline-code">{origin || "not set"}</code>
                                        <button
                                            type="button"
                                            className="qs-icon-btn"
                                            onClick={startEdit}
                                            aria-label="Edit application origin"
                                        >
                                            <i className="bx bx-pencil" />
                                        </button>
                                    </p>
                                )}
                            </div>

                            <div className="qs-config-item">
                                <span className={`qs-check ${origin ? "is-done" : ""}`}>
                                    {origin && <i className="bx bx-check" />}
                                </span>
                                <p className="fw-semibold small mb-1 text-dark">Add the required Allowed URLs</p>
                                <p className="small text-muted mb-1">
                                    URLs Allowed: <code className="qs-inline-code">{origin ? `${origin}/` : "—"}</code>{" "}
                                    (as Callback URL, Logout URL, Web Origin).
                                </p>
                                {onOpenSettings && (
                                    <button type="button" className="qs-link" onClick={onOpenSettings}>
                                        View in Application Settings
                                    </button>
                                )}
                            </div>
                        </div>

                        <hr className="my-4" />

                        <h5 className="mb-3 text-dark">Integrate into your application</h5>

                        {/* AI prompt */}
                        <div className="qs-ai">
                            <div>
                                <h6 className="mb-1 text-dark">
                                    <i className="bx bx-bot me-2" />
                                    Continue the integration with AI
                                </h6>
                                <p className="small text-muted mb-0">
                                    Copy this prompt into ChatGPT, Copilot, Claude Code, Gemini or your favorite
                                    AI-powered IDE to speed up development.
                                </p>
                            </div>
                            <div className="d-flex align-items-center gap-3">
                                <button type="button" className="qs-link" onClick={() => setShowPrompt((v) => !v)}>
                                    {showPrompt ? "Hide Prompt" : "View Prompt"}
                                </button>
                                <button type="button" className="btn btn-primary" onClick={() => copy(prompt)}>
                                    <i className={`bx ${copied ? "bx-check" : "bx-copy"} me-1`} />
                                    {copied ? "Copied" : "Copy Prompt"}
                                </button>
                            </div>
                        </div>
                        {showPrompt && <pre className="qs-prompt">{prompt}</pre>}
                        <p className="qs-disclaimer">
                            This prompt is provided "AS IS" without warranty of any kind. Any code resulting from use
                            of this prompt is generated by third-party tools, and you are solely responsible for
                            verifying its security, accuracy, and compliance.
                        </p>

                        <StepList steps={tech.integrate} variables={variables} />
                    </>
                )}

                {mode === "sample" && (
                    <div className="mt-4">
                        <StepList steps={tech.sample} variables={variables} />
                    </div>
                )}
            </div>
        </div>
    );
}