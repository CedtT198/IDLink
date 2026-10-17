import type { LoginDesign, UpsertLoginDesignDto } from "@/api/generated/models";
import { DEFAULT_THEME, type BrandingTheme } from "./branding-theme.model";

/*
 * Seul endroit qui connaît la forme des données côté API.
 * Hypothèse : LoginDesign / UpsertLoginDesignDto contiennent { colors, fonts, borders },
 * comme BrandingTheme. Si ton DTO est différent (ex: un champ `config`, des colonnes à plat...),
 * adapte uniquement ces deux fonctions.
 */

/** API -> thème du front. Les champs absents prennent la valeur par défaut. */
export function toTheme(design?: LoginDesign): BrandingTheme {
    if (!design) return DEFAULT_THEME;
    return {
        colors: { ...DEFAULT_THEME.colors, ...design.colors },
        fonts: { ...DEFAULT_THEME.fonts, ...design.fonts },
        borders: { ...DEFAULT_THEME.borders, ...design.borders },
    };
}

/** Thème du front -> corps de la requête upsert. */
export function toUpsertDto(theme: BrandingTheme): UpsertLoginDesignDto {
    return {
        colors: theme.colors as unknown as UpsertLoginDesignDto["colors"],
        fonts: theme.fonts as unknown as UpsertLoginDesignDto["fonts"],
        borders: theme.borders as unknown as UpsertLoginDesignDto["borders"],
    };
}
