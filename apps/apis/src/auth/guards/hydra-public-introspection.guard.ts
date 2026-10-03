import { Injectable, CanActivate, Inject, ExecutionContext } from "@nestjs/common";
import { HydraAdminService } from "../../hydra/hydra-admin.service";
import { HYDRA_PUBLIC_SERVICE } from "../../hydra/hydra.module";
import { introspectOrThrow } from "./hydra-introspection.util";

@Injectable()
export class HydraPublicIntrospectionGuard implements CanActivate {
    constructor(@Inject(HYDRA_PUBLIC_SERVICE) private readonly hydra: HydraAdminService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        await introspectOrThrow(this.hydra, request);
        return true;
    }
}