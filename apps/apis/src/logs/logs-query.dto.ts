import { IsDateString, IsIn, IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryLogsDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsIn(['SUCCESS', 'FAILURE', 'PENDING'])
    status?: 'SUCCESS' | 'FAILURE' | 'PENDING';

    @IsOptional()
    @IsString()
    type?: string;

    @IsOptional()
    @IsString()
    actorType?: 'user' | 'developer';

    @IsOptional()
    @IsUUID()
    actorId?: string;

    // 'users' | 'applications' | 'tenants' | 'developers' | ...
    @IsOptional()
    @IsString()
    entityType?: string;

    @IsOptional()
    @IsString()
    idApplication?: string;

    @IsOptional()
    @IsString()
    idUser?: string;

    @IsOptional()
    idTenant?: string;

    @IsOptional()    @IsString()
    @IsInt()
    idDeveloper?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit: number = 10;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;
}