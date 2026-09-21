export type PlanId = "free" | "pro" | "pro_plus";

export interface Plan {
    id: PlanId;
    name: string;
    /** Prix mensuel en dollars */
    price: number;
    /** Pour qui est ce plan */
    audience: string;
    /** Points forts affichés sur la carte */
    includes: string[];
}

export const PLANS: Plan[] = [
    {
        id: "free",
        name: "Free",
        price: 0,
        audience: "Best for discovering the app.",
        includes: [
            "1 tenant",
            "2 applications",
            "Up to 100 monthly active users",
            "3 roles",
            "1 external provider (Google)",
            "24-hour log history",
        ],
    },
    {
        id: "pro",
        name: "Pro",
        price: 9,
        audience: "Best for individuals with a project ready to go live.",
        includes: [
            "3 tenants",
            "10 applications",
            "Up to 1,000 monthly active users",
            "20 roles",
            "3 external providers",
            "7-day log history",
            "Custom login page and email template",
        ],
    },
    {
        id: "pro_plus",
        name: "Pro+",
        price: 15,
        audience: "Best for individuals who need more room to grow.",
        includes: [
            "10 tenants",
            "Unlimited applications",
            "Up to 10,000 monthly active users",
            "Unlimited roles",
            "All external providers",
            "30-day log history",
            "Custom login page and email template",
            "IDLink branding removed",
            "Priority email support",
        ],
    },
];

/** `true` = inclus, `false` = non inclus, string = valeur affichée telle quelle */
export type FeatureValue = string | boolean;

export interface FeatureRow {
    label: string;
    values: Record<PlanId, FeatureValue>;
}

export interface FeatureSection {
    title: string;
    rows: FeatureRow[];
}

export const FEATURE_SECTIONS: FeatureSection[] = [
    {
        title: "Workspace",
        rows: [
            { label: "Tenants", values: { free: "1", pro: "3", pro_plus: "10" } },
            { label: "Applications", values: { free: "2", pro: "10", pro_plus: "Unlimited" } },
            { label: "Monthly active users", values: { free: "100", pro: "1,000", pro_plus: "10,000" } },
            { label: "Roles", values: { free: "3", pro: "20", pro_plus: "Unlimited" } },
        ],
    },
    {
        title: "Authentication",
        rows: [
            { label: "Google sign-in", values: { free: true, pro: true, pro_plus: true } },
            { label: "External providers", values: { free: "1", pro: "3", pro_plus: "All" } },
        ],
    },
    {
        title: "Customization",
        rows: [
            { label: "Custom login page", values: { free: false, pro: true, pro_plus: true } },
            { label: "Custom email template", values: { free: false, pro: true, pro_plus: true } },
            { label: "Remove IDLink branding", values: { free: false, pro: false, pro_plus: true } },
        ],
    },
    {
        title: "Monitoring and support",
        rows: [
            { label: "Log history", values: { free: "24 hours", pro: "7 days", pro_plus: "30 days" } },
            { label: "Support", values: { free: "Community", pro: "Email", pro_plus: "Priority email" } },
        ],
    },
];

export const PLAN_RANK: Record<PlanId, number> = { free: 0, pro: 1, pro_plus: 2 };
