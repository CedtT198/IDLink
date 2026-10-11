/**
 * Données du Quickstart (onglet Overview).
 *
 * C'est LE fichier à remplir : technologies, étapes, commandes et code.
 * Variables utilisables dans les textes et le code :
 *   {{clientId}}  Client ID de l'application
 *   {{domain}}    domaine du tenant
 *   {{origin}}    origine de l'application saisie par l'utilisateur
 */

export interface CodeBlockData {
    /** "terminal" = commande shell, "file" = extrait de fichier (affiche `filename`) */
    kind: "terminal" | "file";
    filename?: string;
    code: string;
    /** Numéros de lignes (à partir de 1) à surligner */
    highlight?: number[];
}

export interface QuickstartStep {
    title: string;
    description?: string;
    /** Liste à puces du type  `domain` : your tenant's domain */
    bullets?: { code: string; text: string }[];
    blocks?: CodeBlockData[];
}

export interface Technology {
    id: string;
    name: string;
    /** Chemin du logo (ex: /img/quickstart/react.svg). Sans icône : initiale affichée. */
    icon?: string;
    /** Couleur de fond de la tuile d'icône (ex: "#f7df1e" pour JavaScript). */
    iconBg?: string;
    /** "cover" : l'image remplit toute la tuile, sans marge ("contain" par défaut). */
    iconFit?: "contain" | "cover";
    /** Prompt IA ("Copy Prompt"). Un prompt par défaut est généré s'il est omis. */
    aiPrompt?: string;
    /** Onglet "Integrate into your application" */
    integrate: QuickstartStep[];
    /** Onglet "Run the sample application" */
    sample: QuickstartStep[];
}

export type QuickstartVariables = Record<string, string>;

/** Remplace les {{variables}} ; laisse le texte tel quel si la variable est inconnue. */
export function fill(text: string, vars: QuickstartVariables): string {
    return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => vars[key] || match);
}

export function defaultPrompt(tech: Technology): string {
    return [
        `Integrate authentication into my ${tech.name} application.`,
        "",
        "Use this configuration:",
        "- Domain: {{domain}}",
        "- Client ID: {{clientId}}",
        "- Callback / Logout URL / Web origin: {{origin}}",
        "",
        "Install the SDK, wrap the app with the provider, and add login / logout buttons.",
    ].join("\n");
}

/* -------------------------------------------------------------------------
   Étapes de départ (TODO) : remplace-les par tes vraies commandes et code.
   ------------------------------------------------------------------------- */

const integratePlaceholder = (name: string): QuickstartStep[] => [
    {
        title: `Install the ${name} SDK`,
        description: "TODO: describe this step.",
        blocks: [{ kind: "terminal", code: "# TODO: install command" }],
    },
    {
        title: "Configure the SDK",
        description: "TODO: describe this step.",
        bullets: [
            { code: "domain", text: "your tenant's domain" },
            { code: "clientId", text: "your application's Client ID" },
            { code: "redirectUri", text: "the URL to redirect back to after authenticating" },
        ],
        blocks: [
            {
                kind: "file",
                filename: "src/main.ts",
                code: [
                    "// TODO: replace with the real integration code",
                    "const config = {",
                    '  domain: "{{domain}}",',
                    '  clientId: "{{clientId}}",',
                    '  redirectUri: "{{origin}}",',
                    "};",
                ].join("\n"),
                highlight: [3, 4, 5],
            },
        ],
    },
];

const samplePlaceholder = (): QuickstartStep[] => [
    {
        title: "Download the sample",
        description: "TODO: describe this step.",
        blocks: [{ kind: "terminal", code: "# TODO: git clone <sample-repository>" }],
    },
    {
        title: "Run the sample",
        description: "TODO: describe this step.",
        blocks: [{ kind: "terminal", code: "npm install\nnpm run dev" }],
    },
];

export const TECHNOLOGIES: Technology[] = [
    { id: "react", name: "React", icon: "/img/technologies/react.webp", integrate: integratePlaceholder("React"), sample: samplePlaceholder() },
    { id: "javascript", name: "JavaScript", icon: "/img/technologies/js.webp", integrate: integratePlaceholder("JavaScript"), sample: samplePlaceholder() },
    { id: "python", name: "Python", icon: "/img/technologies/python.webp", integrate: integratePlaceholder("Python"), sample: samplePlaceholder() },
    { id: "java", name: "Java", icon: "/img/technologies/java.webp", integrate: integratePlaceholder("Java"), sample: samplePlaceholder() },
];