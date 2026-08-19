import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ example: 'Facebook' })
  @IsString()
  @IsNotEmpty({message: "Name field must be filled."})
  @MaxLength(50)
  name!: string;
  
  @ApiProperty({ example: 'domain-name.idlink.com' })
  @IsString()
  @Matches(/^\S+$/, {
    message: 'Domain name can\'t contain spaces.',
  })
  @IsNotEmpty({message: "Domain field must be filled."})
  @MaxLength(50)
  domain!: string;
  
  @ApiProperty({ example: 'Ecommerce frontend application' })
  @IsString()
  @MaxLength(500)
  description!: string;
  
  @ApiProperty({ example: 'Urls callback' })
  @IsNotEmpty({message: "Application must have at least one redirect uri."})
  redirectUris!: string[];
  
  @IsNotEmpty({message: "You must choose a tenant."})
  idTenant!: string;

  @IsNotEmpty({message: "You must choose an application type."})
  idApplicationType!: string;
}