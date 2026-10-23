import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const upsertEmailTemplateSchema = z.object({
    content: z.object({}).catchall(z.any()),
    colors: z.object({}).catchall(z.any()),
    style: z.object({}).catchall(z.any()),
});

export class UpsertEmailTemplateDto extends createZodDto(upsertEmailTemplateSchema) {}