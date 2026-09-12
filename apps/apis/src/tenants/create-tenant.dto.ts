import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateTenantDto {
    @ApiProperty({ example: 'google-dev', description: 'The name of the tenant' })
    @IsString()
    @Matches(/^\S+$/, {
        message: 'Tenant name can\'t contain spaces.',
    })
    @IsNotEmpty({message: "Name field must be filled."})
    @MaxLength(50)
    name!: string;
    
    @ApiProperty({ example: 'Google | Meta', description: 'The name of the organization' })
    @IsString()
    @IsNotEmpty({message: "Friendly name field must be filled."})
    @MaxLength(50)
    friendlyName!: string;
    

    @ApiProperty({ example: 'dev | staging | prod', description: 'The environment where the project actually is' })
    @IsNotEmpty({message: "You must choose an envrionment."})
    idEnvironment!: string;
    
    @ApiProperty({ example: 'fiwojef290f23-f2-30f32f-3', description: 'IdUser of the creator of the tenant' })
    @IsNotEmpty({message: "User cannot be null."})
    idUser!: string;
}