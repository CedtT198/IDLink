import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { LogsModule } from "../logs/logs.module";
import { LoginDesignService } from "./login/login-design.service";
import { LoginDesignController } from "./login/login-design.controller";
import { HydraModule } from "../hydra/hydra.module";
import { EmailTemplateService } from "./email-template/email-template.service";
import { EmailTemplateController } from "./email-template/email-template.controller";
import { DevelopersTenantModule } from "../tenant-developers/developers-tenant.module";

@Module({
    imports: [DatabaseModule, LogsModule, HydraModule, DevelopersTenantModule],
    controllers: [LoginDesignController, EmailTemplateController],
    providers: [LoginDesignService, EmailTemplateService],
    exports: [LoginDesignService, EmailTemplateService],
})

export class DesignModule {}