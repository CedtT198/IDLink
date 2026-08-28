import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { DRIZZLE, type DrizzleDB } from "../database/database.module";
import { eq } from 'drizzle-orm';
import { users } from "../users/users.schema";
import { hashPassword, verifyPassword } from "../utils/password.util";
import { credentials } from "./credentials.schema";

@Injectable()
export class CredentialsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async setPassword(idUser: string, password: string): Promise<void> {
        const passwordHash = await hashPassword(password);

        await this.db
        .insert(credentials)
        .values({ idUser, passwordHash })
        .onConflictDoUpdate({
            target: credentials.idUser,
            set: { passwordHash, updateDate: new Date() },
        });
    }

    async validateCredentials(email: string, password: string) {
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
            await hashPassword(password);
            throw new UnauthorizedException('Invalid credentials');
        }

        const isValid = await verifyPassword(row.passwordHash, password);
        if (!isValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const { passwordHash, ...user } = row;
        return user;
    }
}