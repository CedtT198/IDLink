import { create } from "zustand";
import { DEFAULT_EMAIL_TEMPLATE, type EmailTemplate } from "./email-template-model";

interface EmailTemplateState {
    /** Template actuellement publié (celui utilisé pour les emails d'inscription) */
    saved: EmailTemplate;
    /** Template en cours d'édition */
    draft: EmailTemplate;

    updateDraft: <S extends keyof EmailTemplate, K extends keyof EmailTemplate[S]>(
        section: S,
        key: K,
        value: EmailTemplate[S][K],
    ) => void;
    discardDraft: () => void;
    resetDraftToDefaults: () => void;
    publishDraft: () => void;
}

// TODO: remplacer `saved` par les données de l'API (GET /email-template)
// et brancher `publishDraft` sur un PUT /email-template.
export const useEmailTemplateStore = create<EmailTemplateState>((set, get) => ({
    saved: DEFAULT_EMAIL_TEMPLATE,
    draft: DEFAULT_EMAIL_TEMPLATE,

    updateDraft: (section, key, value) =>
        set((s) => ({
            draft: {
                ...s.draft,
                [section]: { ...s.draft[section], [key]: value },
            },
        })),

    discardDraft: () => set({ draft: get().saved }),
    resetDraftToDefaults: () => set({ draft: DEFAULT_EMAIL_TEMPLATE }),
    publishDraft: () => set({ saved: get().draft }),
}));

export const isEmailTemplateDirty = (a: EmailTemplate, b: EmailTemplate) => JSON.stringify(a) !== JSON.stringify(b);
