import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterLogsDto {
    @ApiProperty({ example: 'login', description: 'Search term used to filter logs by relevant text or content' })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiProperty({ example: 'SUCCESS', description: 'Filter logs by their execution status', enum: ['SUCCESS', 'FAILURE', 'PENDING'] })
    @IsOptional()
    @IsIn(['SUCCESS', 'FAILURE', 'PENDING'])
    status?: 'SUCCESS' | 'FAILURE' | 'PENDING';
    
    @ApiProperty({ example: 'LOGIN', description: 'Filter logs by event type' })
    @IsOptional()
    @IsIn(['API_OPERATION', 'AUTH', 'SYSTEM', 'SECURITY'])
    @IsString()
    type?: string;

    @ApiProperty({ example: 'user', description: 'Filter logs by the type of actor who performed the action', enum: ['user', 'developer'] })
    @IsOptional()
    @IsString()
    actorType?: 'user' | 'developer';

    @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', description: 'Filter logs by the ID of the actor who performed the action' })
    @IsOptional()
    @IsUUID()
    actorId?: string;

    // 'users' | 'applications' | 'tenants' | 'developers' | ...
    @ApiProperty({ example: 'applications', description: 'Filter logs by the type of entity affected by the action' })
    @IsOptional()
    @IsString()
    entityType?: string;

    @ApiProperty({ example: 'app_123456', description: 'Filter logs by application ID' })
    @IsOptional()
    @IsString()
    idApplication?: string;

    @ApiProperty({ example: 'user_123456', description: 'Filter logs by user ID' })
    @IsOptional()
    @IsString()
    idUser?: string;

    @ApiProperty({ example: 'tenant_123456', description: 'Filter logs by tenant ID' })
    @IsOptional()
    idTenant?: string;

    @ApiProperty({ example: 'developer_123456', description: 'Filter logs by developer ID' })
    @IsOptional()
    @IsString()
    idDeveloper?: string;

    @ApiProperty({ example: 1, default: 1, description: 'Page number for paginated results', minimum: 1 })
    @IsOptional()
    @Type(() => Number)
    @Min(1)
    page: number = 1;

    @ApiProperty({ example: 10, default: 10, description: 'Number of logs to return per page', minimum: 10 })
    @IsOptional()
    @Type(() => Number)
    @Min(10)
    @Max(100)
    limit: number = 10;

    @ApiProperty({ example: '2026-01-01T00:00:00.000Z', description: 'Filter logs created on or after this date' })
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiProperty({ example: '2026-12-31T23:59:59.999Z', description: 'Filter logs created on or before this date' })
    @IsOptional()
    @IsDateString()
    endDate?: string;
}