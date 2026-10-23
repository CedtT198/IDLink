import { Inject, Injectable } from '@nestjs/common';
import { and, SQL, ilike, or } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../../database/database.module';
import { externalProviders, ExternalProvidersRow } from './external-providers.schema';

@Injectable()
export class ExternalProviderService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
    ) {}

    async findAll(search?: string): Promise<ExternalProvidersRow[]> {
        const conditions: SQL[] = [];

        const term = search?.trim();
        if (term) {
            const pattern = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
            conditions.push(or(ilike(externalProviders.name, pattern))!);
        }

        return await this.db
            .select()
            .from(externalProviders)
            .where(and(...conditions)); 
    }
}
