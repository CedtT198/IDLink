import type { EmailTemplate as EmailTemplateDesign, UpsertEmailTemplateDto } from "@/api/generated/models";
import { DEFAULT_EMAIL_TEMPLATE, type EmailTemplate } from "./email-template.model";

/*
 * Seul endroit qui connaît la forme des données côté API.
 * Hypothèse : EmailTemplate / UpsertEmailTemplateDto contiennent { content, colors, style },
 * comme le modèle front. Si le DTO backend est différent, adapte uniquement ces deux fonctions.
 */

/** API -> modèle du front. Les champs absents prennent la valeur par défaut. */
export function toEmailTemplate(design?: EmailTemplateDesign): EmailTemplate {
    if (!design) return DEFAULT_EMAIL_TEMPLATE;
    return {
        content: { ...DEFAULT_EMAIL_TEMPLATE.content, ...design.content },
        colors: { ...DEFAULT_EMAIL_TEMPLATE.colors, ...design.colors },
        style: { ...DEFAULT_EMAIL_TEMPLATE.style, ...design.style },
    };
}

/** Modèle du front -> corps de la requête upsert. */
export function toUpsertEmailTemplateDto(template: EmailTemplate): UpsertEmailTemplateDto {
    return {
        content: template.content as unknown as UpsertEmailTemplateDto["content"],
        colors: template.colors as unknown as UpsertEmailTemplateDto["colors"],
        style: template.style as unknown as UpsertEmailTemplateDto["style"],
    };
}
