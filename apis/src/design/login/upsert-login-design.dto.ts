import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const upsertLoginDesignSchema = z.object({
    colors: z.object({}).catchall(z.any()),
    fonts: z.object({}).catchall(z.any()),
    borders: z.object({}).catchall(z.any()),
});

export class UpsertLoginDesignDto extends createZodDto(upsertLoginDesignSchema) {}