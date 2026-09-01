import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AssignRoleDto {
    @ApiProperty({ example: 'fugygyr-3feih1-ofhuew / admin', description: 'Role that will be assigned to the user' })
    @ApiProperty()
    @IsUUID()
    idRole!: string;
}