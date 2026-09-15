import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../../database/database.module';
import { applicationTypes, ApplicationTypeRow } from './application-type.schema';

@Injectable()
export class ApplicationTypeService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async findAll(): Promise<ApplicationTypeRow[]> {
        const appType = await this.db
            .select()
            .from(applicationTypes);

        return appType;
    }
}
