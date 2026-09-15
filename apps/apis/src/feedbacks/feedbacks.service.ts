import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewFeedbackRow, FeedbackRow, feedbacks } from './feedbacks.schema';
import { CreateFeedbackDto } from './create-feedback.dto';

@Injectable()
export class FeedbacksService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        // private readonly appService: ApplicationsService
    ) {}

    async create(dto: CreateFeedbackDto): Promise<FeedbackRow> {
        try {
            const [feedback] = await this.db
                .insert(feedbacks)
                .values(dto as NewFeedbackRow)
                .returning();
            
            return feedback;
        } catch (err: any) {
            throw err;
        }
    }
}