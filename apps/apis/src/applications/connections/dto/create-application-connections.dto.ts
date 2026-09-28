import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateApplicationConnectionDto {
    @ApiProperty({ example: 'fewfiewufew-967976-f32f2-23f23f', description: 'ID of the application' })
    @IsNotEmpty({message: "ID Application cannot be blank."})
    idApplication!: string;
    
    @ApiProperty({ example: 'dewoidje923-f32f2-23f23f ', description: 'ID of the external provider' })
    @IsNotEmpty({message: "ID external provider cannot be blank."})
    idExternalProviders!: string;
}