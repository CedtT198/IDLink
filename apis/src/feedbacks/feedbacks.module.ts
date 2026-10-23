import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { FeedbacksController } from "./feedbacks.controller";
import { FeedbacksService } from "./feedbacks.service";
import { LogsModule } from "../logs/logs.module";

@Module({
    imports: [DatabaseModule, HydraModule, LogsModule],
    controllers: [FeedbacksController],
    providers: [FeedbacksService],
    exports: [FeedbacksService]
})
export class FeedbacksModule{}