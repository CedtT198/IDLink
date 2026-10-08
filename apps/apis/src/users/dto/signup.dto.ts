import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class SignupDto {
    @ApiProperty({ example: 'test@example.com' })
    @IsEmail({}, { message: 'Must be a valid email.' })
    @IsNotEmpty({message: "Email must be filled."})
    @MaxLength(255)
    email!: string;
    
    @ApiProperty({ example: 'Password2$' })
    @Matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!_\-$%?])[^\s]+$/, {
        message: 'Password must contain at least: one digit, one lowercase letter, one uppercase letter, one special character (! ? $ % - _) and no spaces.',
    })
    @IsNotEmpty({message: "Password must be filled."})
    @MinLength(8, { message: 'Password must be at least 8 characters long.' })
    @MaxLength(255)
    password!: string;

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
}