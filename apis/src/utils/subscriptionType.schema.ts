import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const subscriptionType = pgTable('subscription_type', {
    idSubscriptionType: uuid('id_subscription_type').defaultRandom().primaryKey(),
    description: varchar('description', { length: 1000 }).notNull(),
    name: varchar('name', { length: 50 }).notNull(),
});

export type ApplicationType = typeof subscriptionType.$inferSelect;