import 'reflect-metadata';
import { describe, expect, it, jest, beforeEach, afterEach } from '@jest/globals';
import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { IsInt, IsString } from 'class-validator';
import { createZodDto, ZodValidationPipe } from 'nestjs-zod';
import { z } from 'zod';
import { HybridValidationPipe } from './hydra-validation';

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

    describe('aiguillage', () => {
        let zodSpy: ReturnType<typeof jest.spyOn>;
        let classSpy: ReturnType<typeof jest.spyOn>;

        beforeEach(() => {
            zodSpy = jest.spyOn(ZodValidationPipe.prototype, 'transform');
            classSpy = jest.spyOn(ValidationPipe.prototype, 'transform');
        });

        it('délègue un DTO Zod au ZodValidationPipe uniquement', () => {
            const value = { name: 'Alice', age: 30 };
            const metadata = body(UserZodDto);

            pipe.transform(value, metadata);

            expect(zodSpy).toHaveBeenCalledTimes(1);
            expect(zodSpy).toHaveBeenCalledWith(value, metadata);
            expect(classSpy).not.toHaveBeenCalled();
        });

        it('délègue un DTO class-validator au ValidationPipe uniquement', async () => {
            const value = { name: 'Alice', age: 30 };
            const metadata = body(UserClassDto);

            await pipe.transform(value, metadata);

            expect(classSpy).toHaveBeenCalledTimes(1);
            expect(classSpy).toHaveBeenCalledWith(value, metadata);
            expect(zodSpy).not.toHaveBeenCalled();
        });

        it('délègue au ValidationPipe quand metatype est absent', async () => {
            const metadata = body(undefined);

            await pipe.transform('brut', metadata);

            expect(classSpy).toHaveBeenCalledWith('brut', metadata);
            expect(zodSpy).not.toHaveBeenCalled();
        });
    });

    describe('avec un DTO Zod', () => {
        it('retourne la valeur validée', () => {
            const value = { name: 'Alice', age: 30 };

            expect(pipe.transform(value, body(UserZodDto))).toEqual(value);
        });

        it('supprime les propriétés inconnues', () => {
            const value = { name: 'Alice', age: 30, role: 'admin' };

            expect(pipe.transform(value, body(UserZodDto))).toEqual({ name: 'Alice', age: 30 });
        });

        it('lève une BadRequestException si la valeur est invalide', () => {
            const value = { name: 'Alice', age: 'trente' };

            expect(() => pipe.transform(value, body(UserZodDto))).toThrow(BadRequestException);
        });
    });

    describe('avec un DTO class-validator', () => {
        it('transforme la valeur en instance du DTO (transform: true)', async () => {
            const result = await pipe.transform({ name: 'Alice', age: 30 }, body(UserClassDto));

            expect(result).toBeInstanceOf(UserClassDto);
            expect(result).toEqual({ name: 'Alice', age: 30 });
        });

        it('rejette une valeur invalide', async () => {
            const value = { name: 'Alice', age: 'trente' };

            await expect(pipe.transform(value, body(UserClassDto))).rejects.toThrow(BadRequestException);
        });

        it('rejette les propriétés inconnues (forbidNonWhitelisted)', async () => {
            const value = { name: 'Alice', age: 30, role: 'admin' };

            await expect(pipe.transform(value, body(UserClassDto))).rejects.toMatchObject({
                response: { message: ['property role should not exist'] },
            });
        });
    });

    it('laisse passer un type primitif sans validation objet', async () => {
        await expect(pipe.transform('abc', body(String))).resolves.toBe('abc');
    });
});