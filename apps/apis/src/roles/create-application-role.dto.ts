import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateApplicationRoleDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty({message: "Name field must be filled."})
  @MaxLength(50)
  name!: string;

  @ApiPropertyOptional({ example: 'Full access to the applcation ' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}