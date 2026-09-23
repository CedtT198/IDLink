import { Controller, Get, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { SubscriptionService } from './subscription.service';
import { CurrentSubscriptionDto, SubscriptionCatalogDto } from './subscription.dto';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Subscription')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
@Controller('subscription')
export class SubscriptionController {
    constructor(private readonly subscriptionService: SubscriptionService) {}

    @Get('catalog')
    @ApiOperation({ operationId: 'getSubscriptionCatalog', summary: 'Plans et tableau comparatif' })
    @ApiOkResponse({ type: SubscriptionCatalogDto })
    getCatalog(): Promise<SubscriptionCatalogDto> {
        return this.subscriptionService.getCatalog();
    }

    @Get('current')
    @ApiOperation({ operationId: 'getCurrentSubscription', summary: 'Plan courant du développeur connecté' })
    @ApiOkResponse({ type: CurrentSubscriptionDto })
    getCurrent(@CurrentActor() actor: AuthenticatedActor): Promise<CurrentSubscriptionDto> {
        if (actor.type !== 'developer') throw new UnauthorizedException();
        return this.subscriptionService.getCurrentPlan(actor.id);
    }
}