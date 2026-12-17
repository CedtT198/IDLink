Hybrid validation.pipe.spec
 · TS
import 'reflect-metadata';
import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { IsInt, IsString } from 'class-validator';
import { createZodDto, ZodValidationPipe } from 'nestjs-zod';
import { z } from 'zod';
import { HybridValidationPipe } from './hybrid-validation.pipe';
 
class UserZodDto extends createZodDto(z.object({ name: z.string(), age: z.number().int() })) {}


class UserClassDto {
    @IsString()
    name!: string;
 
    @IsInt()
    age!: number;
}

const body = (metatype?: ArgumentMetadata['metatype']): ArgumentMetadata => ({
    type: 'body',
    metatype,
});
 
describe('HybridValidationPipe', () => {
    let pipe: HybridValidationPipe;
 
    beforeEach(() => {
        pipe = new HybridValidationPipe();
    });
 
    afterEach(() => {
        jest.restoreAllMocks();
    });
 
