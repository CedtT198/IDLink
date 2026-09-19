import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

export type AuthenticatedActor =
    | { type: 'user'; id: string; roles: string[] }
    | { type: 'developer'; id: string; roles: string[] };

export const CurrentActor = createParamDecorator((data: unknown, ctx: ExecutionContext): AuthenticatedActor => {
        const request = ctx.switchToHttp().getRequest();
        const raw = request.user;

        if (!raw?.idUser || !raw?.identityType) {
            console.log(raw);
            throw new UnauthorizedException('No authenticated actor found on request.');
        }

        return {
            type: raw.identityType,
            id: raw.idUser,
            roles: raw.roles ?? [],
        };
    },
);