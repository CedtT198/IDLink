import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Controller, UseGuards } from '@nestjs/common/decorators/core';
import { OTPConfigService } from './otp-config.service';
import { Get, Post } from '@nestjs/common/decorators/http/request-mapping.decorator';
import { ParseUUIDPipe } from '@nestjs/common/pipes/parse-uuid.pipe';
import { Param, Query } from '@nestjs/common/decorators/http/route-params.decorator';
import { OTPConfig } from './otp-config.schema';
import { toApiResponse } from '../utils/serialize-dates.util';
import { ApplicationsService } from '../applications/applications.service';
import { ParseIntPipe } from '@nestjs/common';
import { CurrentActor, type AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';

@ApiTags('OTP Config')
@Controller('otp-config')
export class OTPConfigController {
    
    constructor(
        private readonly otpConfigService: OTPConfigService,
        private readonly appService: ApplicationsService
    ) {}

    @Post()
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Create OTP configuration for a given application' })
    async create(
        @Query('idApplication', ParseUUIDPipe) idApplication: string,
        @Query('duration', ParseIntPipe) duration: number,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<OTPConfig> {
        await this.appService.assertOwnedByActor(idApplication, actor);
        const result = await this.otpConfigService.create({idApplication, duration});
        return toApiResponse<Promise<OTPConfig>>(result);
    }

    @Get(':idApplication')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Find OTP configurations for a given application' })
    async findByIdApp(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<OTPConfig> {
        await this.appService.assertOwnedByActor(idApplication, actor);
        const result = await this.otpConfigService.findByApplicationId(idApplication);
        return toApiResponse<Promise<OTPConfig>>(result);
    }
}