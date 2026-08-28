import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsEmail({}, { message: 'Must be a valid email.' })
  @IsNotEmpty({message: "Email must be filled."})
  @MaxLength(255)
  email!: string;
  
  @ApiProperty({ example: 'false' })
  emailVerified?: boolean;

  @ApiProperty({ example: 'Spencer' })
  @IsString()
  @IsNotEmpty({message: "Name field must be filled."})
  @MaxLength(50)
  name!: string;

  @ApiProperty({ example: 'Logan' })
  @IsString()
  @IsNotEmpty({message: "First name must be filled."})
  @MaxLength(25)
  firstName!: string;

  @ApiPropertyOptional({ example: '+33612345678' })
  @IsOptional()
  @Matches(/^\+?[0-9]{7,15}$/, {
    message: 'Must be a valid phone number format.',
  })
  phoneNumber?: string;
  
  avatarUrl?: string;
}