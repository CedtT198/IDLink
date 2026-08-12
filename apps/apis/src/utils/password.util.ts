import * as argon2 from 'argon2';

/**
 * Parametres alignes sur les recommandations OWASP pour Argon2id :
 * memoire >= 19 MiB minimum. On monte a 64 MiB ici pour un meilleur
 * compromis securite/latence sur un serveur backend classique.
 * Plus la memoire est elevee, plus une attaque par force brute sur GPU
 * devient couteuse (Argon2id est concu pour etre "memory-hard").
 *
 * Pas d'annotation `: argon2.Options` ici volontairement : ca elargirait
 * le type et TypeScript ne saurait plus quelle surcharge de argon2.hash()
 * utiliser (celle qui retourne Buffer vs celle qui retourne string).
 * `as const` force un type litteral qui resout la bonne surcharge.
 */
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1,
} as const;

export async function hashPassword(plainPassword: string): Promise<string> {
  return argon2.hash(plainPassword, ARGON2_OPTIONS);
}

export async function verifyPassword(
  passwordHash: string,
  plainPassword: string,
): Promise<boolean> {
  try {
    return await argon2.verify(passwordHash, plainPassword);
  } catch {
    return false;
  }
}