import { createZodDto } from 'nestjs-zod';
import { developerSchema } from '../developers.schema';

const updateDeveloperSchema = developerSchema
    .omit({
        idDeveloper: true,
        creationDate: true,
        updateDate: true,
        latestLog: true,
        emailVerified: true,
    })
    .partial();

export class UpdateDeveloperDto extends createZodDto(updateDeveloperSchema) {}