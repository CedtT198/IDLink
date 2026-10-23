import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const resetPasswordSchema = z.object({
    token: z.string().min(1),
    newPassword: z.string().min(8).max(50),
});

export class ResetPasswordDto extends createZodDto(resetPasswordSchema) {}