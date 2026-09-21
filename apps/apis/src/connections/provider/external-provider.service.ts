import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../../database/database.module';
import { externalProviders, ExternalProvidersRow } from './external-providers.schema';

@Injectable()
export class ExternalProviderService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
    ) {}

    async findAll(): Promise<ExternalProvidersRow[]> {
        return await this.db
            .select()
            .from(externalProviders);
    }
}
