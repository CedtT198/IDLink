import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ExternalProviderService } from './external-provider.service';
import { ExternalProvider } from './external-providers.schema';
import { toApiResponse } from '../../utils/serialize-dates.util';
import { SkipTenantCheck } from '../../auth/guards/tenant.guard';
import { RateLimit } from '../../utils/security/rate-limit';

@ApiTags('External providers')
@Controller('external-providers')
export class ExternalProviderController {
    constructor(private readonly externalProviderService: ExternalProviderService) {}

    @Get()
    @RateLimit('PUBLIC_READ')
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get all external providers' })
    async findAll(@Query('search') search?: string): Promise<ExternalProvider[]> {
        const result = await this.externalProviderService.findAll(search?.slice(0, 100));
        return toApiResponse<Promise<ExternalProvider[]>>(result);
    }
}
