import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateApplicationDto } from './create-application.dto';
import { IsBoolean, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateApplicationDto extends PartialType(CreateApplicationDto) {
    @ApiProperty({ example: 'Ecommerce frontend application' })
    @IsString()
    @MaxLength(500)
    description?: string;

    @ApiProperty({ example: 'http://localhost:4000' })
    @IsNotEmpty({message: "Application must have at least one redirect uri."})
    redirectUris!: string[];

    @IsBoolean()
    isUsingMfa?: boolean;
    
    @IsBoolean()
    isUsingPasswordLess?: boolean;

    @IsBoolean()
    isUsingSocialConnection?: boolean;
}
