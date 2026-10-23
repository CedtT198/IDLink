import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schemas';

export const DRIZZLE = Symbol('DRIZZLE_CONNECTION');
export type DrizzleDB = NodePgDatabase<typeof schema>;

@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: DRIZZLE,
            inject: [ConfigService],
            useFactory: (config: ConfigService): DrizzleDB => {
                const pool = new Pool({
                    connectionString: config.getOrThrow<string>('DATABASE_URL'),
                    max: 20,
                    idleTimeoutMillis: 30_000,
                    connectionTimeoutMillis: 5_000,
                });
                return drizzle(pool, { schema });
            },
        },
    ],
    exports: [DRIZZLE],
})

export class DatabaseModule {}