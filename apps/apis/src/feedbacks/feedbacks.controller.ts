import { Body, Controller, ForbiddenException, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FeedbacksService } from './feedbacks.service';
import { CreateFeedbackDto } from './create-feedback.dto';
import { Feedback } from './feedbacks.schema';
import { toApiResponse } from '../utils/serialize-dates.util';
import { SkipTenantCheck } from '../auth/guards/tenant.guard';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';
import { CurrentActor, type AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { RateLimit } from '../utils/security/rate-limit';

@ApiTags('Feedbacks')
@Controller('feedbacks')
export class FeedbacksController {
    constructor(private readonly feedbacksService: FeedbacksService) {}

    @Post()
    @RateLimit('CREATE')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Create a feedback and rating comments' })
    async create(@Body() dto: CreateFeedbackDto, @CurrentActor() actor: AuthenticatedActor): Promise<Feedback> {
        if (dto.idDeveloper !== actor.id) throw new ForbiddenException('Cannot post feedback on behalf of another developer.');
        const result = this.feedbacksService.create(dto);
        return toApiResponse<Promise<Feedback>>(result);
    }
}