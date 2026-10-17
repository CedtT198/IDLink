import { create } from "zustand";
import { DEFAULT_THEME, type BrandingTheme } from "./branding-theme.model";

interface BrandingState {
    saved: BrandingTheme;
    draft: BrandingTheme;

    updateDraft: <S extends keyof BrandingTheme, K extends keyof BrandingTheme[S]>(
        section: S,
        key: K,
        value: BrandingTheme[S][K],
    ) => void;
    discardDraft: () => void;
    resetDraftToDefaults: () => void;
    publishDraft: () => void;
}

// TODO: remplacer `saved` par les données de ton API (GET /branding)   
// et brancher `publishDraft` sur un PUT /branding.
export const useBrandingStore = create<BrandingState>((set, get) => ({
    saved: DEFAULT_THEME,
    draft: DEFAULT_THEME,

    updateDraft: (section, key, value) =>
        set((s) => ({
            draft: {
                ...s.draft,
                [section]: { ...s.draft[section], [key]: value },
            },
        })),

    discardDraft: () => set({ draft: get().saved }),
    resetDraftToDefaults: () => set({ draft: DEFAULT_THEME }),
    publishDraft: () => set({ saved: get().draft }),
}));

export const isThemeDirty = (a: BrandingTheme, b: BrandingTheme) => JSON.stringify(a) !== JSON.stringify(b);