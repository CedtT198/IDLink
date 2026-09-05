import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginDto {
    @ApiProperty({ example: 'test@example.com', description: 'Email of the user trying to log in' })
    @IsEmail({}, { message: 'Must be a valid email.' })
    @IsNotEmpty({message: "Email must be filled."})
    @MaxLength(255)
    email!: string;
    
    @ApiProperty({ example: 'Pass-word2$', description: 'Password of the user trying to log in'})
    @IsNotEmpty({message: "Password must be filled."})
    @MaxLength(255)
    password!: string;
}