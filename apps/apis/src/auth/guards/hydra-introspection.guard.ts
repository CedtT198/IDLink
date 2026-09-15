import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { HydraAdminService } from '../../hydra/hydra-admin.service';

// local verification of the jwt
@Injectable()
export class HydraIntrospectionGuard implements CanActivate {
    constructor(private readonly hydraAdmin: HydraAdminService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader: string | undefined = request.headers['authorization'];

        if (!authHeader?.startsWith('Bearer ')) {
            throw new UnauthorizedException('Token missing.');
        }

        const token = authHeader.slice('Bearer '.length);
        // console.log('Token: '+token);
        
        const introspection = await this.hydraAdmin.introspectToken(token);
        // console.log('Introspection: '+JSON.stringify(introspection, null, 2));

        if (!introspection.active) {
            throw new UnauthorizedException('Invalid token, has expired or revoked.');
        }

        request.user = {
            idUser: introspection.sub,
            scope: introspection.scope,
            roles: introspection.ext?.roles ?? [],
            identityType: introspection.ext?.identityType
        };
        // console.log(request.user);
        return true;
    }
}
