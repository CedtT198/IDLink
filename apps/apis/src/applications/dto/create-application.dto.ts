import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, IsUrl, Matches, MaxLength } from 'class-validator';

export class CreateApplicationDto {
    @ApiProperty({ example: 'facebook', description: 'Name of the application' })
    @IsString()
    @IsNotEmpty({message: "Name field must be filled."})
    @MaxLength(50)
    name!: string;
    
    @ApiProperty({ example: 'domain-name.idlink.com', description: 'Url app domain' })
    @IsString()
    @Matches(/^\S+$/, {
        message: 'Domain name can\'t contain spaces.',
    })
    @IsNotEmpty({message: "Domain field must be filled."})
    @MaxLength(50)
    domain!: string;
    
    @ApiProperty({ example: 'http://localhost:5173/', description: 'Where the navigator will be redirect after the authentication'})
    @ArrayNotEmpty({ message: 'Application must have at least one redirect uri.' })
    @IsArray({ message: 'RedirectUris must be an array.' })
    // @IsUrl({}, { each: true, message: 'Each redirect uri must be a valid URL.' })
    redirectUris!: string[];
    
    @ApiProperty({ example: 'iuweyr3u2yr-32ru932yr893 / Meta', description: 'Tenant or organization of the app' })
    @IsNotEmpty({message: "You must choose a tenant."})
    idTenant!: string;

    @ApiProperty({ example: 'dewoidje923-f32f2-23f23f / Regular web application', description: 'Type of the application' })
    @IsNotEmpty({message: "You must choose an application type."})
    idApplicationType!: string;
}