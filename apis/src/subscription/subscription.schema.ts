import { boolean, index, integer, jsonb, pgEnum, pgTable, primaryKey, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core';
import { developers } from '../users/developers/developers.schema';

/* ------------------------------------------------------------------ */
/* Catalogue : ce qui est affiché sur la page Subscription             */
/* ------------------------------------------------------------------ */

// Un abonnement proposé (Free, Pro, Pro+...) = une carte + une colonne du tableau comparatif.
export const plans = pgTable('plans', {
    idPlan: uuid('id_plan').defaultRandom().primaryKey(),
    code: varchar('code', { length: 30 }).notNull().unique(),
    name: varchar('name', { length: 50 }).notNull(),
    priceCents: integer('price_cents').notNull().default(0),
    currency: varchar('currency', { length: 3 }).notNull().default('usd'),
    // Phrase sous le prix : "Best for discovering the app."
    audience: varchar('audience', { length: 200 }).notNull(),
    // Ordre d'affichage ET niveau du plan (0 = Free, 1 = Pro, 2 = Pro+).
    // Sert à savoir si un changement est un "Upgrade" ou un "Downgrade" (PLAN_RANK du front).
    rank: integer('rank').notNull().unique(),
    // Permet de retirer un plan de la page sans casser les abonnements existants
    isActive: boolean('is_active').notNull().default(true),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

// Les lignes de la liste "Includes:" d'une carte (plan.includes[] du front).
export const planIncludes = pgTable(
    'plan_includes',
    {
        idPlanInclude: uuid('id_plan_include').defaultRandom().primaryKey(),
        idPlan: uuid('id_plan')
            .notNull()
            .references(() => plans.idPlan, { onDelete: 'cascade' }),
        label: varchar('label', { length: 200 }).notNull(),
        position: integer('position').notNull().default(0),
    },
    (t) => [unique('plan_includes_plan_position_unique').on(t.idPlan, t.position)],
);

// Une section repliable du tableau comparatif : "Workspace", "Authentication"...
export const featureSections = pgTable('feature_sections', {
    idFeatureSection: uuid('id_feature_section').defaultRandom().primaryKey(),
    title: varchar('title', { length: 100 }).notNull(),
    position: integer('position').notNull().unique(),
});

// Une ligne du tableau comparatif : "Tenants", "Custom login page"...
export const features = pgTable(
    'features',
    {
        idFeature: uuid('id_feature').defaultRandom().primaryKey(),
        idFeatureSection: uuid('id_feature_section')
            .notNull()
            .references(() => featureSections.idFeatureSection, { onDelete: 'cascade' }),
        label: varchar('label', { length: 150 }).notNull(),
        position: integer('position').notNull().default(0),
    },
    (t) => [unique('features_section_position_unique').on(t.idFeatureSection, t.position)],
);

// La cellule d'une ligne pour un plan (row.values[planId] du front).
// value : true (coche verte), false (tiret) ou un texte ("10", "Unlimited", "7 days"...).
export const planFeatures = pgTable(
    'plan_features',
    {
        idPlan: uuid('id_plan')
            .notNull()
            .references(() => plans.idPlan, { onDelete: 'cascade' }),
        idFeature: uuid('id_feature')
            .notNull()
            .references(() => features.idFeature, { onDelete: 'cascade' }),
        value: jsonb('value').$type<string | boolean>().notNull(),
    },
    (t) => [primaryKey({ columns: [t.idPlan, t.idFeature] }), index('plan_features_feature_idx').on(t.idFeature)],
);

/* ------------------------------------------------------------------ */
/* Abonnement d'un développeur : donne le "Current plan" du front      */
/* ------------------------------------------------------------------ */

export const subscriptionStatus = pgEnum('subscription_status', ['active', 'canceled', 'past_due']);

// Un développeur a au plus un abonnement. Pas de ligne = plan Free (le service renvoie 'free').
export const subscriptions = pgTable('subscriptions', {
    idSubscription: uuid('id_subscription').defaultRandom().primaryKey(),
    idDeveloper: uuid('id_developer')
        .notNull()
        .unique()
        .references(() => developers.idDeveloper, { onDelete: 'cascade' }),
    // restrict : on ne peut pas supprimer un plan encore utilisé (désactive-le avec isActive)
    idPlan: uuid('id_plan')
        .notNull()
        .references(() => plans.idPlan, { onDelete: 'restrict' }),
    status: subscriptionStatus('status').notNull().default('active'),
    startDate: timestamp('start_date', { withTimezone: true }).defaultNow().notNull(),
    // Fin de la période payée en cours (null = pas d'échéance)
    currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }),
    // true = l'abonnement s'arrêtera à currentPeriodEnd au lieu de se renouveler
    cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type PlanRow = typeof plans.$inferSelect;
export type NewPlanRow = typeof plans.$inferInsert;
export type PlanIncludeRow = typeof planIncludes.$inferSelect;
export type FeatureSectionRow = typeof featureSections.$inferSelect;
export type FeatureRow = typeof features.$inferSelect;
export type PlanFeatureRow = typeof planFeatures.$inferSelect;
export type SubscriptionRow = typeof subscriptions.$inferSelect;
export type NewSubscriptionRow = typeof subscriptions.$inferInsert;