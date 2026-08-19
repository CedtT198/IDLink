import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { HydraAdminService } from '../../hydra/hydra-admin.service';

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
    const introspection = await this.hydraAdmin.introspectToken(token);

    if (!introspection.active) {
      throw new UnauthorizedException('Invalid token, has expired or revoked.');
    }

    // sub = id_user, injecté par Hydra à partir de ce qu'on lui a donné au login
    request.user = { idUser: introspection.sub, scope: introspection.scope };
    return true;
  }
}
