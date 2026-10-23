import { ApiProperty  } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class RequestResetPasswordDto {
    @ApiProperty({ example: 'test@example.com' })
    @IsEmail({}, { message: 'Must be a valid email.' })
    @IsNotEmpty({message: "Email must be filled."})
    @MaxLength(255)
    email!: string;
}