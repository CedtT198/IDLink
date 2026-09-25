import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FeedbacksService } from './feedbacks.service';
import { CreateFeedbackDto } from './create-feedback.dto';
import { Feedback } from './feedbacks.schema';
import { toApiResponse } from '../utils/serialize-dates.util';
import { SkipTenantCheck } from '../auth/guards/tenant.guard';

@ApiTags('Feedbacks')
@Controller('feedbacks')
export class FeedbacksController {
    constructor(private readonly feedbacksService: FeedbacksService) {}

    @Post()
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Create a feedback and rating comments' })
    async create(@Body() dto: CreateFeedbackDto): Promise<Feedback> {
        const result = this.feedbacksService.create(dto);
        return toApiResponse<Promise<Feedback>>(result);
    }
}