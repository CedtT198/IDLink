import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateRoleDto {
    @ApiProperty({ example: 'admin', description: 'Name of the role that will be created' })
    @IsString()
    @IsNotEmpty({message: "Name field must be filled."})
    @MaxLength(50)
    name!: string;

    @ApiPropertyOptional({ example: 'Full access to the applcation', description: 'Describe what the role can do' })
    @IsNotEmpty({message: "Description cannot be null."})
    @IsString()
    @MaxLength(255)
    description!: string;
    
    // @ApiProperty({ example: 'fiwojef290f23-f2-30f32f-3', description: 'idApplication of the role' })
    // @IsNotEmpty({message: "Application cannot be null."})
    // idApplication!: string;
    
    @ApiProperty({ example: 'fiwojef290f23-f2-30f32f-3', description: 'IdTenant use to check if the application is really part of the tenant' })
    @IsNotEmpty({message: "Tenant cannot be null."})
    idTenant!: string;
}