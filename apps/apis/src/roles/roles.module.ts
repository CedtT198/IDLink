import { Module } from "@nestjs/common";
import { RolesService } from "./roles.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { RolesController } from "./roles.controller";

@Module({
    imports: [DatabaseModule, HydraModule],
    controllers: [RolesController],
    providers: [RolesService],
    exports: [RolesService]
})
export class RolesModule{}