import { pgTable, uuid, varchar, integer, timestamp } from 'drizzle-orm/pg-core';
import { applications } from '../applications/applications.schema';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';

export const otpConfig = pgTable('otp_config', {
    idOtpConfig: uuid('id_otp_config').defaultRandom().primaryKey(),
    idApplication: uuid('id_application').notNull().references(() => applications.idApplication, { onDelete: 'cascade' }),
    duration: integer('duration').notNull().default(180), // in seconds
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type OTPConfigRow = typeof otpConfig.$inferSelect;
export type NewOTPConfigRow = typeof otpConfig.$inferInsert;


const otpSchema = createSelectSchema(otpConfig, {
    updateDate: timestampOverride,
});
export class OTPConfig extends createZodDto(otpSchema) {}