import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginUserDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsEmail({}, { message: 'Must be a valid email.' })
  @IsNotEmpty({message: "Email must be filled."})
  @MaxLength(255)
  email!: string;
  
  @ApiProperty({ example: 'Password2$' })
  @IsNotEmpty({message: "Password must be filled."})
  @MaxLength(255)
  password!: string;
}