import { PartialType } from '@nestjs/swagger';
import { Tenant } from './tenants.schema';

export class UpdateTenantDto extends PartialType(Tenant) {}
