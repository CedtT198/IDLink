import { sql } from 'drizzle-orm';
import { DrizzleDB } from '../database/database.module';
import { featureSections, features, planFeatures, planIncludes, plans } from './subscription.schema';

type Value = string | boolean;

const PLANS = [
    {
        code: 'free', name: 'Free', priceCents: 0, rank: 0,
        audience: 'Best for discovering the app.',
        includes: ['1 tenant', '2 applications', 'Up to 100 monthly active users', '3 roles', '1 external provider (Google)', '24-hour log history'],
    },
    {
        code: 'pro', name: 'Pro', priceCents: 900, rank: 1,
        audience: 'Best for individuals with a project ready to go live.',
        includes: ['3 tenants', '10 applications', 'Up to 1,000 monthly active users', '20 roles', '3 external providers', '7-day log history', 'Custom login page and email template'],
    },
    {
        code: 'pro_plus', name: 'Pro+', priceCents: 1500, rank: 2,
        audience: 'Best for individuals who need more room to grow.',
        includes: ['10 tenants', 'Unlimited applications', 'Up to 10,000 monthly active users', 'Unlimited roles', 'All external providers', '30-day log history', 'Custom login page and email template', 'IDLink branding removed', 'Priority email support'],
    },
];

const SECTIONS: { title: string; rows: { label: string; values: Record<string, Value> }[] }[] = [
    {
        title: 'Workspace',
        rows: [
            { label: 'Tenants', values: { free: '1', pro: '3', pro_plus: '10' } },
            { label: 'Applications', values: { free: '2', pro: '10', pro_plus: 'Unlimited' } },
            { label: 'Monthly active users', values: { free: '100', pro: '1,000', pro_plus: '10,000' } },
            { label: 'Roles', values: { free: '3', pro: '20', pro_plus: 'Unlimited' } },
        ],
    },
    {
        title: 'Authentication',
        rows: [
            { label: 'Google sign-in', values: { free: true, pro: true, pro_plus: true } },
            { label: 'External providers', values: { free: '1', pro: '3', pro_plus: 'All' } },
        ],
    },
    {
        title: 'Customization',
        rows: [
            { label: 'Custom login page', values: { free: false, pro: true, pro_plus: true } },
            { label: 'Custom email template', values: { free: false, pro: true, pro_plus: true } },
            { label: 'Remove IDLink branding', values: { free: false, pro: false, pro_plus: true } },
        ],
    },
    {
        title: 'Monitoring and support',
        rows: [
            { label: 'Log history', values: { free: '24 hours', pro: '7 days', pro_plus: '30 days' } },
            { label: 'Support', values: { free: 'Community', pro: 'Email', pro_plus: 'Priority email' } },
        ],
    },
];

/** Idempotent : peut être relancé, met à jour les données existantes. */
export async function seedSubscriptionCatalog(db: DrizzleDB) {
    // 1. Plans + "Includes"
    const planIdByCode = new Map<string, string>();
    for (const p of PLANS) {
        const [row] = await db
            .insert(plans)
            .values({ code: p.code, name: p.name, priceCents: p.priceCents, rank: p.rank, audience: p.audience })
            .onConflictDoUpdate({
                target: plans.code,
                set: { name: p.name, priceCents: p.priceCents, rank: p.rank, audience: p.audience, updateDate: sql`now()` },
            })
            .returning({ idPlan: plans.idPlan });
        planIdByCode.set(p.code, row.idPlan);

        for (const [position, label] of p.includes.entries()) {
            await db
                .insert(planIncludes)
                .values({ idPlan: row.idPlan, label, position })
                .onConflictDoUpdate({ target: [planIncludes.idPlan, planIncludes.position], set: { label } });
        }
    }

    // 2. Sections, lignes et valeurs par plan
    for (const [sectionPos, section] of SECTIONS.entries()) {
        const [s] = await db
            .insert(featureSections)
            .values({ title: section.title, position: sectionPos })
            .onConflictDoUpdate({ target: featureSections.position, set: { title: section.title } })
            .returning({ idFeatureSection: featureSections.idFeatureSection });

        for (const [rowPos, row] of section.rows.entries()) {
            const [f] = await db
                .insert(features)
                .values({ idFeatureSection: s.idFeatureSection, label: row.label, position: rowPos })
                .onConflictDoUpdate({
                    target: [features.idFeatureSection, features.position],
                    set: { label: row.label },
                })
                .returning({ idFeature: features.idFeature });

            for (const [code, value] of Object.entries(row.values)) {
                await db
                    .insert(planFeatures)
                    .values({ idPlan: planIdByCode.get(code)!, idFeature: f.idFeature, value })
                    .onConflictDoUpdate({ target: [planFeatures.idPlan, planFeatures.idFeature], set: { value } });
            }
        }
    }
}