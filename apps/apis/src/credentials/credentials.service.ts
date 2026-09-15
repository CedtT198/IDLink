import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { DRIZZLE, type DrizzleDB } from "../database/database.module";
import { eq } from 'drizzle-orm';
import { users } from "../users/users.schema";
import { hashPassword, verifyPassword } from "../utils/password.util";
import { userCredentials } from "./user-credentials.schema";
import { developerCredentials } from "./dev-credentials.schema";
import { developers } from "../database/schemas";

@Injectable()
export class CredentialsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    // DEVELOPER
    async setDevPassword(idDev: string, password: string): Promise<void> {
        const passwordHash = await hashPassword(password);

        await this.db
        .insert(developerCredentials)
        .values({ idDeveloper: idDev, passwordHash })
        .onConflictDoUpdate({
            target: developerCredentials.idDeveloper,
            set: { passwordHash, updateDate: new Date() },
        });
    }
    
    async validateDevCredentials(email: string, password: string) {
        const [row] = await this.db
            .select({
                idDeveloper: developers.idDeveloper,
                email: developers.email,
                name: developers.name,
                passwordHash: developerCredentials.passwordHash,
            })
            .from(developers)
            .innerJoin(developerCredentials, eq(developerCredentials.idDeveloper, developers.idDeveloper))
            .where(eq(developers.email, email));

        if (!row) {
            await hashPassword(password);
            throw new UnauthorizedException('Invalid credentials');
        }

        const isValid = await verifyPassword(row.passwordHash, password);
        if (!isValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const { passwordHash, ...dev } = row;
        return dev;
    }


    // USER
    async setUserPassword(idUser: string, password: string): Promise<void> {
        const passwordHash = await hashPassword(password);

        await this.db
        .insert(userCredentials)
        .values({ idUser, passwordHash })
        .onConflictDoUpdate({
            target: userCredentials.idUser,
            set: { passwordHash, updateDate: new Date() },
        });
    }

    async validateUserCredentials(email: string, password: string) {
        const [row] = await this.db
        .select({
            idUser: users.idUser,
            email: users.email,
            name: users.name,
            passwordHash: userCredentials.passwordHash,
        })
        .from(users)
        .innerJoin(userCredentials, eq(userCredentials.idUser, users.idUser))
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