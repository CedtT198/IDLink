import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { applicationType, ApplicationType } from './application-type.schema';

@Injectable()
export class ApplicationTypeService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async findAll(): Promise<ApplicationType[]> {
        const appType = await this.db
            .select()
            .from(applicationType);

        return appType;
    }
}
