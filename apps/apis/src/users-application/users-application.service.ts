import { pgTable, uuid, timestamp, primaryKey } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { users } from '../users/users.schema';
import { applications } from '../applications/applications.schema';
import { Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewUserApplicationRow, UserApplicationRow, usersApplication } from './users-application.schema';

interface Props {
    idUser: string,
    idApplication: string
}

@Injectable()
export class UsersApplicationService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB,) {}

    async create(dto: Props): Promise<UserApplicationRow> {
        try {
            const [userApp] = await this.db
                .insert(usersApplication)
                .values(dto as NewUserApplicationRow)
                .returning();
            return userApp;
        } catch (err: any) {
            console.log('ERROR CREATING USER\n');
            throw new InternalServerErrorException('Unable to create user in the application.');
        }
    }
}