import { pgTable, uuid, varchar, integer, timestamp } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { developers } from '../database/schemas';

export const feedbacks = pgTable('feedbacks', {
    idFeedback: uuid('id_feedback').defaultRandom().primaryKey(),
    idDeveloper: uuid('id_developer').notNull().references(() => developers.idDeveloper, { onDelete: 'cascade' }),
    comment: varchar('comment', { length: 500 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    rating: integer('rating').notNull(),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
});

export type FeedbackRow = typeof feedbacks.$inferSelect;
export type NewFeedbackRow = typeof feedbacks.$inferInsert;

const feedbackSchema = createSelectSchema(feedbacks, {
    creationDate: timestampOverride,
});

export class Feedback extends createZodDto(feedbackSchema) {}