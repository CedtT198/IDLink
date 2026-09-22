import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Controller } from '@nestjs/common/decorators/core';
import { OTPConfigService } from './otp-config.service';
import { Get, Post } from '@nestjs/common/decorators/http/request-mapping.decorator';
import { ParseUUIDPipe } from '@nestjs/common/pipes/parse-uuid.pipe';
import { Param, Query } from '@nestjs/common/decorators/http/route-params.decorator';
import { OTPConfig } from './otp-config.schema';
import { toApiResponse } from '../utils/serialize-dates.util';

@ApiTags('OTP Config')
@Controller('otp-config')
export class OTPConfigController {
    
    constructor(
        private readonly otpConfigService: OTPConfigService,
    ) {}

    @Post('')
    @ApiOperation({ summary: 'Create OTP configuration for a given application' })
    create(@Query('idApplication', ParseUUIDPipe) idApplication: string, @Query('duration', ParseUUIDPipe) duration: number): Promise<OTPConfig> {
        const result = this.otpConfigService.create({idApplication, duration});
        return toApiResponse<Promise<OTPConfig>>(result);
    }

    @Get(':idApplication')
    @ApiOperation({ summary: 'Find OTP configurations for a given application' })
    findByIdApp(@Param('idApplication', ParseUUIDPipe) idApplication: string): Promise<OTPConfig> {
        const result = this.otpConfigService.findByApplicationId(idApplication);
        return toApiResponse<Promise<OTPConfig>>(result);
    }
}