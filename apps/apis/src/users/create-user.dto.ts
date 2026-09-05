import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateUserDto {
    @ApiProperty({ example: 'fernando-ce@gmail.com', description: 'Email of the new user' })
    @IsEmail({}, { message: 'Must be a valid email.' })
    @IsNotEmpty({message: "Email must be filled."})
    @MaxLength(255)
    email!: string;
    
    @ApiPropertyOptional({ example: 'false', description: 'Sees if the email has been verified by the user or not' })
    emailVerified?: boolean;

    @ApiProperty({ example: 'Fernanco', description: 'Name of the user' })
    @IsString()
    @IsNotEmpty({message: "Name field must be filled."})
    @MaxLength(50)
    name!: string;

    @ApiProperty({ example: 'Celo', description: 'First name of the user' })
    @IsString()
    @IsNotEmpty({message: "First name must be filled."})
    @MaxLength(25)
    firstName!: string;

    @ApiPropertyOptional({ example: '+33612345678', description: 'Phone number of the user' })
    @IsOptional()
    @Matches(/^\+?[0-9]{7,15}$/, {
        message: 'Must be a valid phone number format.',
    })
    phoneNumber?: string;
    
    @ApiPropertyOptional({ example: 'https://lh3.googleusercontent.com/a/ACg8ocJXLVHJWEfKkBNz6', description: 'User\'s url of his  avatar picture ' })
    @IsOptional()
    avatarUrl?: string;
}