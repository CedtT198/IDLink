import { PartialType, OmitType } from '@nestjs/swagger';
import { Tenant } from '../tenants.schema';

export class UpdateTenantDto extends PartialType(
    OmitType(Tenant, ['creationDate', 'updateDate', 'lastUse'] as const)
) {}