import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateTenantDto {
  @ApiProperty({ example: 'Company name' })
  @IsString()
  @Matches(/^\S+$/, {
    message: 'Tenant name can\'t contain spaces.',
  })
  @IsNotEmpty({message: "Name field must be filled."})
  @MaxLength(50)
  name!: string;

  @IsNotEmpty({message: "You must choose an envrionment."})
  idEnvironment!: string;

  @IsNotEmpty({message: "User cannot be null."})
  idUser!: string;
}