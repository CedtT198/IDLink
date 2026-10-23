import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Application } from '../applications.schema';
import { ArrayNotEmpty, IsArray, IsBoolean, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateApplicationDto extends PartialType(Application) {
    @ApiProperty({ example: 'facebook', description: 'Name of the application' })
    @IsString()
    @MaxLength(50)
    name?: string;
    
    @ApiProperty({ example: 'http://flaticon.com/icon_rocket', description: 'URL to your logo' })
    @IsString()
    @MaxLength(500)
    logo?: string;

    @ApiPropertyOptional({ example: 'Social media app', description: 'Tells what the application does'})
    @IsString()
    @MaxLength(500)
    description?: string;

    @ApiProperty({ example: 'http://localhost:5173/', description: 'Where the navigator will be redirect after the authentication'})
    @ArrayNotEmpty({ message: 'Application must have at least one redirect uri.' })
    @IsArray({ message: 'RedirectUris must be an array.' })
    redirectUris!: string[];

    // @ApiPropertyOptional({ example: 'true', description: 'Tells if the app uses multi factor authentication or not'})
    // @IsBoolean()
    // isUsingMfa?: boolean;
    
    // @ApiPropertyOptional({ example: 'true', description: 'Tells if the app uses authentication without password'})
    // @IsBoolean()
    // isUsingPasswordLess?: boolean;

    // @ApiPropertyOptional({ example: 'true', description: 'Tells if the app uses connection with external provider'})
    // @IsBoolean()
    // isUsingSocialConnection?: boolean;
}
