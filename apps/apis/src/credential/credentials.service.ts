import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { DRIZZLE, type DrizzleDB } from "../database/database.module";
import { eq } from 'drizzle-orm';
import { users } from "../user/users.schema";
import { hashPassword, verifyPassword } from "../util/password.util";
import { credentials } from "./credentials.schema";

@Injectable()
export class CredentialsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    /**
     * À appeler à l'inscription ou lors d'un changement de mot de passe.
     * `onConflictDoUpdate` gère à la fois la création initiale et le remplacement.
     */
    async setPassword(idUser: string, plainPassword: string): Promise<void> {
        const passwordHash = await hashPassword(plainPassword);

        await this.db
        .insert(credentials)
        .values({ idUser, passwordHash })
        .onConflictDoUpdate({
            target: credentials.idUser,
            set: { passwordHash, updateDate: new Date() },
        });
    }

  /**
   * À appeler au login : vérifie email + mot de passe.
   * Retourne l'utilisateur (sans le hash) si valide, sinon lève une 401.
   */
    async validateCredentials(email: string, plainPassword: string) {
        const [row] = await this.db
        .select({
            idUser: users.idUser,
            email: users.email,
            name: users.name,
            passwordHash: credentials.passwordHash,
        })
        .from(users)
        .innerJoin(credentials, eq(credentials.idUser, users.idUser))
        .where(eq(users.email, email));

        if (!row) {
            // On hash quand même un mot de passe factice pour que le temps de
            // réponse reste similaire à un vrai échec de vérification
            // (mitigation contre les attaques par mesure de timing).
            await hashPassword(plainPassword);
            throw new UnauthorizedException('Identifiants invalides');
        }

        const isValid = await verifyPassword(row.passwordHash, plainPassword);
        if (!isValid) {
            throw new UnauthorizedException('Identifiants invalides');
        }

        const { passwordHash, ...user } = row;
        return user;
    }
}