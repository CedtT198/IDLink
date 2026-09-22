import { ApiProperty  } from '@nestjs/swagger';
import { IsNotEmpty, Matches, MaxLength } from 'class-validator';

export class ResetPasswordDto {    
    @IsNotEmpty({message: "Token cannot be empty."})
    token!: string;

    @ApiProperty({ example: 'Password2$' })
    @Matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!_\-$%?])[^\s]+$/, {
        message: 'Password must contain at least: one digit, one lowercase letter, one uppercase letter, one special character (! ? $ % - _) and no spaces.',
    })
    @IsNotEmpty({message: "Password must be filled."})
    @MaxLength(255)
    password!: string;
}