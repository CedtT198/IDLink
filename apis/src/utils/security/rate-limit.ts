import { minutes, seconds, Throttle } from '@nestjs/throttler';

/**
 * Presets de rate limiting. Chaque preset s'applique PAR ROUTE et PAR IP
 * (le compteur est isolé par couple controller/méthode + client).
 *
 * - limit         : nombre de requêtes autorisées dans la fenêtre `ttl`
 * - ttl           : durée de la fenêtre (ms)
 * - blockDuration : une fois la limite dépassée, l'IP reste bloquée sur la route
 *                   pendant cette durée (ms). Sert de frein anti brute-force.
 *
 * Pour ajuster une limite, modifie uniquement ce fichier.
 */
export const RATE_LIMITS = {
    // --- Authentification / secrets ---------------------------------------------------------
    LOGIN:                  { limit: 5,   ttl: minutes(1),  blockDuration: minutes(5) },
    PASSWORD_RESET_REQUEST: { limit: 3,   ttl: minutes(15), blockDuration: minutes(15) },
    PASSWORD_RESET_CONFIRM: { limit: 5,   ttl: minutes(15), blockDuration: minutes(15) },
    SIGNUP:                 { limit: 10,  ttl: minutes(10), blockDuration: minutes(10) },
    EMAIL_VERIFY:           { limit: 10,  ttl: minutes(1),  blockDuration: minutes(1) },

    // --- Tokens OAuth2 ----------------------------------------------------------------------
    TOKEN_EXCHANGE:         { limit: 10,  ttl: minutes(1),  blockDuration: minutes(1) },
    TOKEN_REFRESH:          { limit: 20,  ttl: minutes(1),  blockDuration: minutes(1) },
    TOKEN_REVOKE:           { limit: 10,  ttl: minutes(1),  blockDuration: minutes(1) },

    // --- Flux OAuth2 / redirections navigateur ----------------------------------------------
    OAUTH_FLOW:             { limit: 30,  ttl: minutes(1),  blockDuration: seconds(30) },
    SOCIAL_START:           { limit: 10,  ttl: minutes(1),  blockDuration: minutes(1) },

    // --- API métier -------------------------------------------------------------------------
    PUBLIC_READ:            { limit: 60,  ttl: minutes(1),  blockDuration: seconds(30) },
    READ:                   { limit: 120, ttl: minutes(1),  blockDuration: seconds(30) },
    WRITE:                  { limit: 30,  ttl: minutes(1),  blockDuration: minutes(1) },
    CREATE:                 { limit: 10,  ttl: minutes(1),  blockDuration: minutes(2) },
    DELETE:                 { limit: 10,  ttl: minutes(1),  blockDuration: minutes(2) },
} as const;

export type RateLimitPreset = keyof typeof RATE_LIMITS;

/** Limite par défaut appliquée aux routes qui n'ont pas de @RateLimit() explicite (filet de sécurité). */
export const DEFAULT_RATE_LIMIT = { limit: 60, ttl: minutes(1), blockDuration: seconds(30) } as const;

/**
 * Applique un preset de rate limit à une route (ou à un controller entier).
 *
 * @example
 *   @Post('login')
 *   @RateLimit('LOGIN')
 *   login() {}
 */
export const RateLimit = (preset: RateLimitPreset) => Throttle({ default: { ...RATE_LIMITS[preset] } });
