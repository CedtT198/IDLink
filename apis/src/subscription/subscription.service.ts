import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { featureSections, features, planFeatures, planIncludes, plans, subscriptions } from './subscription.schema';
import { CurrentSubscriptionDto, FeatureSectionDto, PlanCode, PlanDto, SubscriptionCatalogDto } from './subscription.dto';

@Injectable()
export class SubscriptionService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    /** Catalogue affiché sur la page Subscription (cartes + tableau comparatif). */
    async getCatalog(): Promise<SubscriptionCatalogDto> {
        const [planRows, includeRows, sectionRows, featureRows, valueRows] = await Promise.all([
            this.db.select().from(plans).where(eq(plans.isActive, true)).orderBy(asc(plans.rank)),
            this.db.select().from(planIncludes).orderBy(asc(planIncludes.position)),
            this.db.select().from(featureSections).orderBy(asc(featureSections.position)),
            this.db.select().from(features).orderBy(asc(features.position)),
            this.db.select().from(planFeatures),
        ]);

        const codeById = new Map(planRows.map((p) => [p.idPlan, p.code as PlanCode]));

        const planDtos: PlanDto[] = planRows.map((p) => ({
            id: p.code as PlanCode,
            name: p.name,
            price: p.priceCents / 100,
            audience: p.audience,
            includes: includeRows.filter((i) => i.idPlan === p.idPlan).map((i) => i.label),
        }));

        const valuesByFeature = new Map<string, Record<string, string | boolean>>();
        for (const v of valueRows) {
            const code = codeById.get(v.idPlan);
            if (!code) continue; // plan inactif
            const current = valuesByFeature.get(v.idFeature) ?? {};
            current[code] = v.value;
            valuesByFeature.set(v.idFeature, current);
        }

        const sections: FeatureSectionDto[] = sectionRows.map((s) => ({
            title: s.title,
            rows: featureRows
                .filter((f) => f.idFeatureSection === s.idFeatureSection)
                .map((f) => ({ label: f.label, values: valuesByFeature.get(f.idFeature) ?? {} })),
        }));

        return { plans: planDtos, sections };
    }

    /** Plan courant du développeur. Pas d'abonnement (ou expiré) = 'free'. */
    async getCurrentPlan(idDeveloper: string): Promise<CurrentSubscriptionDto> {
        const [row] = await this.db
            .select({
                code: plans.code,
                status: subscriptions.status,
                currentPeriodEnd: subscriptions.currentPeriodEnd,
            })
            .from(subscriptions)
            .innerJoin(plans, eq(plans.idPlan, subscriptions.idPlan))
            .where(eq(subscriptions.idDeveloper, idDeveloper))
            .limit(1);

        if (!row) return { plan: 'free' };

        const expired =
            row.status === 'canceled' && (!row.currentPeriodEnd || row.currentPeriodEnd.getTime() <= Date.now());
        return { plan: expired ? 'free' : (row.code as PlanCode) };
    }
}