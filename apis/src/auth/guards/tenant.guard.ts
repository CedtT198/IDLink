import {
    CanActivate,
    ExecutionContext,
    Injectable,
    BadRequestException,
    ForbiddenException,
    SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DevelopersTenantService } from '../../tenant-developers/developers-tenant.service';
import { AuthenticatedActor } from '../decorator/current-actor.decorator';
import { isUUID } from 'class-validator';

/**
 * Où aller chercher l'idTenant sur la requête, par ordre de priorité.
 * - 'param:xxx'  -> req.params[xxx]
 * - 'query:xxx'  -> req.query[xxx]
 * - 'header'     -> req.headers['x-tenant-id']
 * - 'body:xxx'   -> req.body[xxx]
 * - 'resolve'    -> utilise un resolver personnalisé (ex: via idApplication)
 */
export type TenantSource =
    | { type: 'param'; key: string }
    | { type: 'query'; key: string }
    | { type: 'header' }
    | { type: 'body'; key: string }
    | { type: 'resolve'; resolver: (req: any) => Promise<string | undefined> };

export const TENANT_SOURCE_KEY = 'tenant_source';
export const SKIP_TENANT_CHECK_KEY = 'skip_tenant_check';

/**
 * Décorateur pour préciser où le guard doit lire l'idTenant pour cette route.
 * Par défaut (si absent), le guard essaie: params.idTenant -> params.id -> header x-tenant-id.
 *
 * Exemples:
 *   @TenantSource({ type: 'param', key: 'id' })
 *   @TenantSource({ type: 'header' })
 *   @TenantSource({ type: 'resolve', resolver: async (req) => appService.getTenantId(req.params.idApplication) })
 */
export const TenantSource = (source: TenantSource) => SetMetadata(TENANT_SOURCE_KEY, source);

/**
 * Marque une route comme n'ayant pas besoin de vérification tenant
 * (ex: endpoints globaux réservés à un rôle "owner"/plateforme).
 */
export const SkipTenantCheck = () => SetMetadata(SKIP_TENANT_CHECK_KEY, true);

@Injectable()
export class TenantGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly devTenantService: DevelopersTenantService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const skip = this.reflector.getAllAndOverride<boolean>(SKIP_TENANT_CHECK_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (skip) return true;

        const req = context.switchToHttp().getRequest();
        const rawUser = req.user;

        const actor: AuthenticatedActor | undefined = rawUser?.idUser && rawUser?.identityType ? { type: rawUser.identityType, id: rawUser.idUser, roles: rawUser.roles ?? [] } : undefined;

        if (!actor) {
            // HydraIntrospectionGuard doit tourner AVANT TenantGuard dans la liste des @UseGuards.
            throw new ForbiddenException('Missing authenticated actor for tenant check.');
        }

        const idTenant = await this.resolveTenantId(context, req);
        if (!idTenant) {
            throw new BadRequestException('Missing tenant context (idTenant).');
        }
        
        // Valeur venant du client : doit être un UUID (évite les tableaux ?idTenant[]=x et les erreurs SQL 500)
        if (typeof idTenant !== 'string' || !isUUID(idTenant)) {
            throw new BadRequestException('Invalid tenant id.');
        }

        // Les "developers" sont rattachés à des tenants via DevelopersTenant.
        // Les "users" finaux appartiennent à un tenant via leur application/inscription :
        // adapter cette branche à votre modèle si un end-user a directement un idTenant.
            console.log(actor);
            console.log(actor.type);
        if (actor.type === 'developer') {
            const hasAccess = await this.devTenantService.hasAccess(actor.id, idTenant);
            if (!hasAccess) {
                throw new ForbiddenException('You do not have access to this tenant.');
            }
        } else {
            // SÉCURITÉ (fail-closed) : avant, tout acteur non-développeur passait ce guard sans aucune vérification.
            // Les routes protégées par TenantGuard sont des routes d'administration réservées aux développeurs.
            throw new ForbiddenException('Tenant-scoped routes are restricted to developers.');
        }

        // Rendu disponible pour le reste du pipeline (controller, services) via @CurrentTenant().
        req.tenantId = idTenant;
        return true;
    }

    private async resolveTenantId(context: ExecutionContext, req: any): Promise<string | undefined> {
        const source = this.reflector.getAllAndOverride<TenantSource>(TENANT_SOURCE_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (source) {
            switch (source.type) {
                case 'param':
                    return req.params?.[source.key];
                case 'query':
                    return req.query?.[source.key];
                case 'header':
                    return req.headers?.['x-tenant-id'];
                case 'body':
                    return req.body?.[source.key];
                case 'resolve':
                    return source.resolver(req);
            }
        }

        // Fallback par défaut si aucune @TenantSource n'est déclarée sur la route.
        return (
            req.params?.idTenant ??
            req.params?.id ??
            req.headers?.['x-tenant-id'] ??
            req.body?.idTenant
        );
    }
}