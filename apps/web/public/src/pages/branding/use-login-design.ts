import { useEffect } from "react";
// TODO: chemin à ajuster selon le tag Swagger réel une fois `npm run generate:api`
// exécuté (voir src/api/generated/README.md). Le endpoint appelé doit être
// PUBLIC côté backend (pas de guard d'auth), puisqu'il est utilisé avant login.
import { useLoginDesignControllerFindByTenant } from "@/api/generated/login-design/login-design";
import { DEFAULT_THEME, type BrandingTheme } from "./branding-theme.model";
import { toTheme } from "./login-design-mapper";
import { loadThemeFont } from "./theme-to-css-vars";
import { useErrorToast } from "@/components/providers/ToastProvider";

interface UsePublicLoginDesignResult {
    theme: BrandingTheme;
    isLoading: boolean;
    isError: boolean;
}

/**
 * Version publique (non-authentifiée) du chargement du thème de connexion.
 * `idTenant` doit venir de l'URL (voir Login.tsx / Register.tsx), résolu
 * côté backend à partir du login_challenge — jamais choisi librement côté
 * front pour autre chose que l'affichage.
 */
export function useLoginDesign(idTenant?: string): UsePublicLoginDesignResult {
    const { data, isLoading, error, isError } = useLoginDesignControllerFindByTenant(idTenant ?? "", {
        query: { enabled: !!idTenant },
    });
    useErrorToast(error);

    const theme = data ? toTheme(data) : DEFAULT_THEME;

    // Précharge la police choisie dès que le thème est connu, pour éviter
    // un flash de texte avec la police par défaut.
    useEffect(() => {
        loadThemeFont(theme.fonts.family);
    }, [theme.fonts.family]);

    return { theme, isLoading, isError };
}
