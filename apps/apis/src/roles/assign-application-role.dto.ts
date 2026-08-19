import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class AssignApplicationRoleDto {
  @ApiProperty()
  @IsUUID()
  idApplicationRole!: string;
}