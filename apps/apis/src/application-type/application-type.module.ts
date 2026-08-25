import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { ApplicationTypeService } from "./application-type.service";

@Module({
    imports: [DatabaseModule],
    providers: [ApplicationTypeService],
    exports: [ApplicationTypeService]
})

export class ApplicationTypeModule {}