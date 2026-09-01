import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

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
    
    @ApiPropertyOptional({ example: 'Social media app', description: 'Tells what the application does'})
    @IsString()
    @MaxLength(500)
    description?: string;
    
    @ApiProperty({ example: 'http://localhost:5173/', description: 'Where the navigator will be redirect after the authentication'})
    @IsNotEmpty({message: "Application must have at least one redirect uri."})
    redirectUris!: string[];
    
    @ApiProperty({ example: 'iuweyr3u2yr-32ru932yr893 / Meta', description: 'Tenant or organization of the app' })
    @IsNotEmpty({message: "You must choose a tenant."})
    idTenant!: string;

    @ApiProperty({ example: 'dewoidje923-f32f2-23f23f / Regular web application', description: 'Type of the application' })
    @IsNotEmpty({message: "You must choose an application type."})
    idApplicationType!: string;
}