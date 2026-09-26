import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ExternalProviderService } from './external-provider.service';
import { ExternalProvidersRow } from './external-providers.schema';
import { toApiResponse } from '../../utils/serialize-dates.util';
import { SkipTenantCheck } from '../../auth/guards/tenant.guard';

@ApiTags('External providers')
@Controller('external-providers')
export class ExternalProviderController {
    constructor(private readonly externalProviderService: ExternalProviderService) {}

    @Get()
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get all external providers' })
    findAll(): Promise<ExternalProvidersRow[]> {
        const result = this.externalProviderService.findAll();
        return toApiResponse<Promise<ExternalProvidersRow[]>>(result);
    }
}
