import { Logger } from '@nestjs/common';

const logger = new Logger('Sanitize');

/**
 * Champs qu'un client a le droit de modifier via PATCH, par ressource.
 *
 * Les DTO d'update du projet sont des `PartialType(<schéma de la table>)` : sans liste blanche, un client peut envoyer
 * n'importe quelle colonne (emailVerified, idTenant, clientId, clientSecret...) et elle part telle quelle dans le
 * `.set({ ...dto })` de Drizzle (mass assignment).
 *
 * Pour autoriser un champ supplémentaire côté API, ajoute-le ICI.
 */
export const UPDATE_FIELDS = {
    DEVELOPER: ['name', 'firstName', 'phoneNumber', 'avatarUrl'],
    END_USER: ['name', 'firstName', 'phoneNumber', 'avatarUrl'],
    TENANT: ['name', 'friendlyName', 'logo', 'useMfaMail', 'useMfaPhoneMessage', 'idEnvironment'],
    APPLICATION: [
        'name', 'description', 'domain', 'logo', 'redirectUris',
        'isUsingMfa', 'isUsingPasswordLess', 'isUsingSocialConnection', 'idApplicationType',
    ],
} as const;

/**
 * Ne garde que les clés autorisées. Les autres sont ignorées silencieusement (et signalées dans les logs serveur),
 * ce qui reste compatible avec un front qui renverrait l'objet complet.
 */
export function pickAllowed<T extends object>(dto: T, allowed: readonly string[]): Partial<T> {
    const out: Record<string, unknown> = {};
    const dropped: string[] = [];
    for (const [key, value] of Object.entries(dto ?? {})) {
        if (allowed.includes(key)) out[key] = value;
        else dropped.push(key);
    }
    if (dropped.length) logger.warn(`Champs non modifiables ignorés : ${dropped.join(', ')}`);
    return out as Partial<T>;
}

/** Convertit un paramètre de query en entier borné ; valeur par défaut si absent ou invalide. */
export function toBoundedInt(value: unknown, fallback: number, min: number, max: number): number {
    const n = typeof value === 'string' ? parseInt(value, 10) : NaN;
    if (!Number.isFinite(n)) return fallback;
    return Math.min(Math.max(n, min), max);
}

/** Retourne la chaîne tronquée, ou undefined si ce n'est pas une chaîne (ex: ?search[]=a donne un tableau). */
export function toSafeString(value: unknown, maxLength = 100): string | undefined {
    return typeof value === 'string' && value.length > 0 ? value.slice(0, maxLength) : undefined;
}
