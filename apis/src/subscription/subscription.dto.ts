import { ApiProperty } from '@nestjs/swagger';

export const PLAN_CODES = ['free', 'pro', 'pro_plus'] as const;
export type PlanCode = (typeof PLAN_CODES)[number];

export class PlanDto {
    @ApiProperty({ enum: PLAN_CODES, example: 'pro' })
    id!: PlanCode;

    @ApiProperty({ example: 'Pro' })
    name!: string;

    @ApiProperty({ description: 'Prix mensuel en dollars', example: 9 })
    price!: number;

    @ApiProperty({ example: 'Best for individuals with a project ready to go live.' })
    audience!: string;

    @ApiProperty({ type: [String] })
    includes!: string[];
}

export class FeatureRowDto {
    @ApiProperty({ example: 'Tenants' })
    label!: string;

    @ApiProperty({
        description: 'Valeur par code de plan : true = inclus, false = non inclus, string = affichée telle quelle',
        type: 'object',
        additionalProperties: { oneOf: [{ type: 'string' }, { type: 'boolean' }] },
        example: { free: '1', pro: '3', pro_plus: '10' },
    })
    values!: Record<string, string | boolean>;
}

export class FeatureSectionDto {
    @ApiProperty({ example: 'Workspace' })
    title!: string;

    @ApiProperty({ type: [FeatureRowDto] })
    rows!: FeatureRowDto[];
}

export class SubscriptionCatalogDto {
    @ApiProperty({ type: [PlanDto] })
    plans!: PlanDto[];

    @ApiProperty({ type: [FeatureSectionDto] })
    sections!: FeatureSectionDto[];
}

export class CurrentSubscriptionDto {
    @ApiProperty({ enum: PLAN_CODES, example: 'free' })
    plan!: PlanCode;
}