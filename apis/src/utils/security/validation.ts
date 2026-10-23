/**
 * URI de redirection OAuth : schéma + "://" + reste, sans espace.
 * Autorise http(s) et les schémas d'applications mobiles (monapp://callback).
 * Interdit les schémas exécutables / locaux (javascript:, data:, vbscript:, file:).
 */
export const REDIRECT_URI_REGEX = /^(?!(?:javascript|data|vbscript|file):)[a-z][a-z0-9+.-]*:\/\/\S+$/i;

export const REDIRECT_URI_MESSAGE =
    'Each redirect uri must be an absolute URL (https://..., http://localhost..., or a custom app scheme). javascript:, data:, vbscript: and file: are forbidden.';
