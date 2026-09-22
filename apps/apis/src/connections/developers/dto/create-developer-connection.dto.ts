import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateDevelopersConnectionDto {
    @ApiProperty({ example: 'wefhuiief0-7823-f320238f', description: 'Developer ID' })
    @IsNotEmpty({message: "ID developer must be known."})
    idDeveloper!: string;
    
    @ApiProperty({ example: '\'google\' | \'azure-ad\' | \'keycloak\' | \'local\'', description: 'The name of the external provider or \'local\' if no provider used.' })
    @IsNotEmpty({message: "Provider must be filled."})
    provider!: string;

    @ApiProperty({ example: 'google-oauth2|f83y423984y3-340932u4832', description: 'Developer ID from the provider' })
    @IsNotEmpty({message: "Provider ID must be filled."})
    providerId!: string;

    @ApiPropertyOptional({ example: 'fernando@gmail.com', description: 'Developer email from the provider' })
    emailAtProvider?: string;

    @ApiPropertyOptional({ example: '', description: '' })
    rawProfile?: any;
}