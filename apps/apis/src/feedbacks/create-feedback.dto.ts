import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateFeedbackDto {
    @ApiProperty({ example: 'alice@gmail.com', description: 'The email we will send answers.' })
    @IsString()
    @IsNotEmpty({message: "Email field must be filled."})
    @MaxLength(255)
    email!: string;

    @ApiProperty({ example: 'fiwojef290f23-f2-30f32f-3', description: 'idDeveloper of the user who comments' })
    @IsNotEmpty({message: "idDeveloper cannot be null."})
    idDeveloper!: string;

    @ApiPropertyOptional({ example: 'The application is very helpful', description: 'Describe your comment' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    comment!: string;
    
    @ApiProperty({ example: '9', description: 'Score of the application out of 10' })
    @IsNotEmpty({message: "Rating cannot be null."})
    @IsNumber()
    @Min(1, { message: 'Rating must be at least 1.' })
    @Max(10, { message: 'Rating cannot exceed 10.' })
    rating!: number;
}