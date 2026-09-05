import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateRoleDto {
    @ApiProperty({ example: 'admin', description: 'Name of the role that will be created' })
    @IsString()
    @IsNotEmpty({message: "Name field must be filled."})
    @MaxLength(50)
    name!: string;

    @ApiPropertyOptional({ example: 'Full access to the applcation', description: 'Describe what the role can do' })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    description?: string;
}