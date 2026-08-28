import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateUsersConnectionDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsNotEmpty({message: "ID user must be knowed."})
  idUser!: string;
  
  @ApiProperty({ example: '\'google\' | \'azure-ad\' | \'keycloak\' | \'local\'' })
  @IsNotEmpty({message: "Provider must be filled."})
  provider!: string;

  @ApiProperty({ example: 'google-oauth2|f83y423984y3-340932u4832' })
  @IsNotEmpty({message: "Provider ID must be filled."})
  providerId!: string;

  @ApiProperty({ example: 'test@example.com' })
  emailAtProvider?: string;

  @ApiProperty({ example: '' })
  rawProfile?: any;
}