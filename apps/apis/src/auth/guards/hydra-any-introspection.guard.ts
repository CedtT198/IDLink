import { Injectable, CanActivate, Inject, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { HydraAdminService } from "../../hydra/hydra-admin.service";
import { HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE } from "../../hydra/hydra.module";
import { extractBearerToken, attachUserFromIntrospection } from "./hydra-introspection.util";

@Injectable()
export class HydraAnyIntrospectionGuard implements CanActivate {
    constructor(
        @Inject(HYDRA_DEVELOPER_SERVICE) private readonly hydraDeveloper: HydraAdminService,
        @Inject(HYDRA_PUBLIC_SERVICE) private readonly hydraPublic: HydraAdminService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = extractBearerToken(request);

        const developerResult = await this.hydraDeveloper.introspectToken(token);
        if (developerResult.active) {
            attachUserFromIntrospection(request, developerResult);
            return true;
        }

        const publicResult = await this.hydraPublic.introspectToken(token);
        if (publicResult.active) {
            attachUserFromIntrospection(request, publicResult);
            return true;
        }

        throw new UnauthorizedException('Invalid token, has expired or revoked.');
    }
}