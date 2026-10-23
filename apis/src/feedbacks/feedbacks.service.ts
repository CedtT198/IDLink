import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewFeedbackRow, FeedbackRow, feedbacks } from './feedbacks.schema';
import { CreateFeedbackDto } from './create-feedback.dto';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class FeedbacksService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService,
    ) {}

    async create(dto: CreateFeedbackDto): Promise<FeedbackRow> {
        try {
            const [feedback] = await this.db
                .insert(feedbacks)
                .values(dto as NewFeedbackRow)
                .returning();
            
            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Created feedback`,
                entityType: 'feedbacks',
                entityId: feedback.idFeedback,
                actorType: 'developer',
                actorId: dto.idDeveloper
            });
            return feedback;
        } catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create feedback`,
                entityType: 'feedbacks',
                actorType: 'developer',
                actorId: dto.idDeveloper,
                metadata: { error: err.message, code: err.code },
            });
            throw err;
        }
    }
}