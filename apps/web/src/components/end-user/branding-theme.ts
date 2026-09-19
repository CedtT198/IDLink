export interface BrandingColors {
    // Boutons
    primaryButton: string;
    primaryButtonLabel: string;
    secondaryButtonBorder: string;
    secondaryButtonLabel: string;
    // Liens & états
    links: string;
    baseFocus: string;
    baseHover: string;
    // Textes
    headerText: string;
    bodyText: string;
    inputLabel: string;
    inputText: string;
    // Widget & champs
    widgetBackground: string;
    widgetBorder: string;
    inputBackground: string;
    inputBorder: string;
    readOnlyBackground: string;
    // Messages
    error: string;
    success: string;
    // Page
    pageBackground: string;
}

export interface BrandingFonts {
    family: string;
    titleSize: number;
    bodySize: number;
    buttonSize: number;
    inputLabelSize: number;
    linksSize: number;
    linksStyle: "normal" | "underlined";
}

export interface BrandingBorders {
    buttonRadius: number;
    buttonBorderWidth: number;
    inputRadius: number;
    inputBorderWidth: number;
    widgetRadius: number;
    widgetBorderWidth: number;
    widgetShadow: boolean;
}

export interface BrandingTheme {
    colors: BrandingColors;
    fonts: BrandingFonts;
    borders: BrandingBorders;
}

export const DEFAULT_THEME: BrandingTheme = {
    colors: {
        primaryButton: "#696cff",
        primaryButtonLabel: "#ffffff",
        secondaryButtonBorder: "#c9cace",
        secondaryButtonLabel: "#1e212a",
        links: "#696cff",
        baseFocus: "#696cff",
        baseHover: "#000000",
        headerText: "#1e212a",
        bodyText: "#1e212a",
        inputLabel: "#65676e",
        inputText: "#1e212a",
        widgetBackground: "#ffffff",
        widgetBorder: "#c9cace",
        inputBackground: "#ffffff",
        inputBorder: "#c9cace",
        readOnlyBackground: "#c2c8d0",
        error: "#d03c38",
        success: "#13a688",
        pageBackground: "#f5f5f9",
    },
    fonts: {
        family: "Public Sans",
        titleSize: 24,
        bodySize: 14,
        buttonSize: 14,
        inputLabelSize: 13,
        linksSize: 14,
        linksStyle: "normal",
    },
    borders: {
        buttonRadius: 6,
        buttonBorderWidth: 1,
        inputRadius: 6,
        inputBorderWidth: 1,
        widgetRadius: 8,
        widgetBorderWidth: 0,
        widgetShadow: true,
    },
};

export const FONT_OPTIONS = [
    "Public Sans",
    "Inter",
    "Roboto",
    "Poppins",
    "DM Sans",
    "Nunito",
    "system-ui",
] as const;