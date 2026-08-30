import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateApplicationDto } from './create-application.dto';
import { IsBoolean, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateApplicationDto extends PartialType(CreateApplicationDto) {
    @ApiPropertyOptional({ example: 'Social media app', description: 'Tells what the application does'})
    @IsString()
    @MaxLength(500)
    description?: string;

    @ApiProperty({ example: 'http://localhost:5173/', description: 'Where the navigator will be redirect after the authentication'})
    @IsNotEmpty({message: "Application must have at least one redirect uri."})
    redirectUris?: string[];

    @ApiPropertyOptional({ example: 'true', description: 'Tells if the app uses multi factor authentication or not'})
    @IsBoolean()
    isUsingMfa?: boolean;
    
    @ApiPropertyOptional({ example: 'true', description: 'Tells if the app uses authentication without password'})
    @IsBoolean()
    isUsingPasswordLess?: boolean;

    @ApiPropertyOptional({ example: 'true', description: 'Tells if the app uses connection with external provider'})
    @IsBoolean()
    isUsingSocialConnection?: boolean;
}
