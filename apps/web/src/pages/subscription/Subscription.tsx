import { useState } from "react";
import { useToast } from "@/components/providers/ToastProvider";
import "@/components/subscription/subscription.css";
import { FEATURE_SECTIONS, PLANS, PLAN_RANK, type FeatureValue, type Plan, type PlanId } from "@/components/subscription/plans";

function FeatureCell({ value }: { value: FeatureValue }) {
    if (value === true) {
        return (
            <span className="sub-yes" role="img" aria-label="Included">
                <i className="bx bx-check" aria-hidden />
            </span>
        );
    }
    if (value === false) {
        return <span className="sub-no" role="img" aria-label="Not included">–</span>;
    }
    return <span>{value}</span>;
}

function PlanCard({ plan, currentPlan, onSelect }: { plan: Plan; currentPlan: PlanId; onSelect: (plan: Plan) => void }) {
    const isCurrent = plan.id === currentPlan;
    const isUpgrade = PLAN_RANK[plan.id] > PLAN_RANK[currentPlan];

    return (
        <article className={`shadow-sm sub-card${isCurrent ? " is-current" : ""}`} aria-labelledby={`plan-${plan.id}`}>
            {isCurrent && <span className="sub-badge">Current plan</span>}

            <h2 id={`plan-${plan.id}`} className="sub-name">{plan.name}</h2>
            <div>
                <span className="sub-price">${plan.price}</span>
                <span className="sub-per">/mo</span>
            </div>
            <p className="sub-audience fw-semibold">{plan.audience}</p>

            <hr className="sub-rule" />

            <p className="sub-includes">Includes:</p>
            <ul className="sub-list">
                {plan.includes.map((item) => (
                    <li key={item}>
                        <i className="bx bx-check" aria-hidden />
                        <span>{item}</span>
                    </li>
                ))}
            </ul>

            {isCurrent ? (
                <></>
                // <button type="button" className="btn btn-outline-dark w-100" disabled>Current plan</button>
            ) : (
                <button
                    type="button"
                    className={`btn w-100 ${isUpgrade ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => onSelect(plan)}
                >
                    {isUpgrade ? "Upgrade" : "Downgrade"}
                </button>
            )}
        </article>
    );
}

export function Subscription() {
    const { setInfo } = useToast();

    // get current plan
    const [currentPlan] = useState<PlanId>("free");
    const [closedSections, setClosedSections] = useState<Set<string>>(new Set());

    const handleSelect = (plan: Plan) => {
        // checkout
        setInfo(`Checkout for ${plan.name} isn't connected yet.`);
    };

    const toggleSection = (title: string) =>
        setClosedSections((prev) => {
            const next = new Set(prev);
            if (next.has(title)) next.delete(title);
            else next.add(title);
            return next;
        });

    return (
        <div>
            <h1 className="text-dark mb-1">Subscription</h1>
            <p className="text-muted">Choose the plan that fits how you use IDLink. You can change it at any time.</p>
            <hr />

            <div className="row g-4 my-2">
                {PLANS.map((plan) => (
                    <div className="col-12 col-lg-4" key={plan.id}>
                        <PlanCard plan={plan} currentPlan={currentPlan} onSelect={handleSelect} />
                    </div>
                ))}
            </div>

            {/* <h2 className="text-dark mt-5 mb-3">Compare plans</h2> */}
            <div className="sub-compare mt-5">
                <table className="sub-table">
                    <thead>
                        <tr>
                            <td className="sub-col-label" style={{ borderBottom: "1px solid #ebedf2" }} />
                            {PLANS.map((plan) => {
                                const isCurrent = plan.id === currentPlan;
                                return (
                                    <th key={plan.id} scope="col" className={isCurrent ? "is-current" : ""}>
                                        {/* Place réservée sur chaque colonne pour garder les titres alignés */}
                                        <div className="sub-current-tab" style={{ visibility: isCurrent ? "visible" : "hidden" }}>Current plan</div>
                                        <div className="sub-th">
                                            {plan.name}
                                            <small>{plan.price === 0 ? "Free" : `$${plan.price}/mo`}</small>
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {FEATURE_SECTIONS.map((section) => {
                            const open = !closedSections.has(section.title);
                            return (
                                <SectionRows key={section.title} title={section.title} open={open} onToggle={() => toggleSection(section.title)} currentPlan={currentPlan} rows={section.rows} />
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function SectionRows({ title, open, onToggle, currentPlan, rows }: {
    title: string;
    open: boolean;
    onToggle: () => void;
    currentPlan: PlanId;
    rows: (typeof FEATURE_SECTIONS)[number]["rows"];
}) {
    return (
        <>
            <tr>
                <th scope="colgroup" className="sub-col-label" style={{ padding: 0 }}>
                    <button type="button" className="sub-section-btn" aria-expanded={open} onClick={onToggle}>
                        {title}
                        <i className="bx bx-chevron-up" aria-hidden />
                    </button>
                </th>
                {PLANS.map((plan) => (
                    <td key={plan.id} className={plan.id === currentPlan ? "is-current" : ""} />
                ))}
            </tr>
            {open && rows.map((row) => (
                <tr key={row.label}>
                    <th scope="row" className="sub-col-label" style={{ fontWeight: 400 }}>{row.label}</th>
                    {PLANS.map((plan) => (
                        <td key={plan.id} className={plan.id === currentPlan ? "is-current" : ""}>
                            <FeatureCell value={row.values[plan.id]} />
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
}
