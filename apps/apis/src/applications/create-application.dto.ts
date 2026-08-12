import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ example: 'Facebook' })
  @IsString()
  @IsNotEmpty({message: "Name field must be filled."})
  @MaxLength(50)
  name!: string;
}