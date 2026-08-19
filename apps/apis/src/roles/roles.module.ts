import { Module } from "@nestjs/common";
import { ApplicationRolesService } from "./application-roles.service";
import { ApplicationRolesController } from "./application-roles.controller";
import { DatabaseModule } from "../database/database.module";
import { SystemRolesService } from "./system-roles.service";

@Module({
    imports: [DatabaseModule],
    controllers: [ApplicationRolesController],
    providers: [ApplicationRolesService, SystemRolesService],
    exports: [ApplicationRolesService, SystemRolesService]
})
export class RolesModule{}