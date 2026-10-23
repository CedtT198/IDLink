// hybrid-validation.pipe.ts
import { ArgumentMetadata, Injectable, PipeTransform, ValidationPipe } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { isZodDto } from 'nestjs-zod/dto';

@Injectable()
export class HybridValidationPipe implements PipeTransform {
    private readonly zodPipe = new ZodValidationPipe();
    private readonly classValidatorPipe = new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    });

    transform(value: unknown, metadata: ArgumentMetadata) {
        const { metatype } = metadata;
        if (metatype && isZodDto(metatype)) {
            return this.zodPipe.transform(value, metadata);
        }
        return this.classValidatorPipe.transform(value, metadata);
    }
}