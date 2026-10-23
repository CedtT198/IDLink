import type { LoginDesign, UpsertLoginDesignDto } from "@/api/generated/models";
import { DEFAULT_THEME, type BrandingTheme } from "./branding-theme.model";

export function toTheme(design?: LoginDesign): BrandingTheme {
    if (!design) return DEFAULT_THEME;
    return {
        colors: { ...DEFAULT_THEME.colors, ...design.colors },
        fonts: { ...DEFAULT_THEME.fonts, ...design.fonts },
        borders: { ...DEFAULT_THEME.borders, ...design.borders },
    };
}

export function toUpsertDto(theme: BrandingTheme): UpsertLoginDesignDto {
    return {
        colors: theme.colors as unknown as UpsertLoginDesignDto["colors"],
        fonts: theme.fonts as unknown as UpsertLoginDesignDto["fonts"],
        borders: theme.borders as unknown as UpsertLoginDesignDto["borders"],
    };
}
