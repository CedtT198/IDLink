import { Controller, Get, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { SubscriptionService } from './subscription.service';
import { CurrentSubscriptionDto, SubscriptionCatalogDto } from './subscription.dto';
import { SkipTenantCheck } from '../auth/guards/tenant.guard';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';
import { RateLimit } from '../utils/security/rate-limit';

@ApiTags('Subscription')
@Controller('subscription')
export class SubscriptionController {
    constructor(private readonly subscriptionService: SubscriptionService) {}

    @Get('catalog')
    @RateLimit('PUBLIC_READ')
    @SkipTenantCheck()
    @ApiOperation({ operationId: 'getSubscriptionCatalog', summary: 'Plans et tableau comparatif' })
    @ApiOkResponse({ type: SubscriptionCatalogDto })
    getCatalog(): Promise<SubscriptionCatalogDto> {
        return this.subscriptionService.getCatalog();
    }

    @Get('current')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ operationId: 'getCurrentSubscription', summary: 'Plan courant du développeur connecté' })
    @ApiOkResponse({ type: CurrentSubscriptionDto })
    getCurrent(@CurrentActor() actor: AuthenticatedActor): Promise<CurrentSubscriptionDto> {
        if (actor.type !== 'developer') throw new UnauthorizedException();
        // Note: si l'abonnement est en réalité par tenant (et non par développeur),
        // il faudra ici passer idTenant (via @CurrentTenant() + TenantGuard) plutôt que actor.id.
        return this.subscriptionService.getCurrentPlan(actor.id);
    }
}