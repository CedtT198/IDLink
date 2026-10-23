// hydra-introspection.util.ts
import { Request } from 'express';
import { UnauthorizedException } from '@nestjs/common';
import { HydraAdminService, HydraIntrospection, IdentityType } from '../../hydra/hydra-admin.service';

export interface RequestUser {
    idUser: string;
    scope?: string;
    roles: string[];
    identityType?: IdentityType;
    idTenant?: string;
    clientId?: string;
}

export function extractBearerToken(request: Request): string {
    const authHeader = request.headers['authorization'];
    if (!authHeader?.startsWith('Bearer ')) {
        throw new UnauthorizedException('Token missing.');
    }
    return authHeader.slice('Bearer '.length);
}

export function attachUserFromIntrospection(request: Request, introspection: HydraIntrospection): void {
    if (!introspection.sub) {
        throw new UnauthorizedException('Token is active but missing subject.');
    }

    const user: RequestUser = {
        idUser: introspection.sub,
        scope: introspection.scope,
        roles: introspection.ext?.roles ?? [],
        identityType: introspection.ext?.identityType,
        idTenant: introspection.ext?.idTenant,
        clientId: introspection.client_id,
    };

    request['user'] = user;
}

export async function introspectOrThrow(hydra: HydraAdminService, request: Request): Promise<HydraIntrospection> {
    const token = extractBearerToken(request);
    const introspection: HydraIntrospection = await hydra.introspectToken(token);

    if (!introspection.active) {
        throw new UnauthorizedException('Invalid token, has expired or revoked.');
    }

    attachUserFromIntrospection(request, introspection);
    return introspection;
}