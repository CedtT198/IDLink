import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { DRIZZLE, type DrizzleDB } from "../database/database.module";
import { eq } from 'drizzle-orm';
import { users } from "../users/users.schema";
import { hashPassword, verifyPassword } from "../utils/password.util";
import { userCredentials } from "./user-credentials.schema";
import { developerCredentials } from "./dev-credentials.schema";
import { developers } from "../database/schemas";
import { LogsService } from "../logs/logs.service";

@Injectable()
export class CredentialsService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService,
    ) {}

    // DEVELOPER
    async setDevPassword(idDev: string, password: string): Promise<void> {
        const passwordHash = await hashPassword(password);

        try {
            await this.db
                .insert(developerCredentials)
                .values({ idDeveloper: idDev, passwordHash })
                .onConflictDoUpdate({
                    target: developerCredentials.idDeveloper,
                    set: { passwordHash, updateDate: new Date() },
                });
            
            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'SECURITY',
                description: 'Developer password set/updated',
                entityType: 'developers',
                entityId: idDev,
                actorType: 'developer',
                actorId: idDev,
            });
        }
        catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: `Failed to set developer password for ${idDev}`,
                entityType: 'developers',
                entityId: idDev,
                actorType: 'developer',
                actorId: idDev,
                metadata: { error: err.message },
            });
            throw err;
        }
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

            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: 'Developer login failed: invalid credentials',
                entityType: 'developers',
                metadata: { attemptedEmail: email, reason: 'unknown_email' },
            });
            throw new UnauthorizedException('Invalid credentials');
        }

        const isValid = await verifyPassword(row.passwordHash, password);
        if (!isValid) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: 'Developer login failed: invalid credentials',
                entityType: 'developers',
                entityId: row.idDeveloper,
                actorType: 'developer',
                actorId: row.idDeveloper,
                metadata: { reason: 'wrong_password' },
            });
            throw new UnauthorizedException('Invalid credentials');
        }

        const { passwordHash, ...dev } = row;
        return dev;
    }


    // USER
    async setUserPassword(idUser: string, password: string): Promise<void> {
        const passwordHash = await hashPassword(password);

        try {
            await this.db
                .insert(userCredentials)
                .values({ idUser, passwordHash })
                .onConflictDoUpdate({
                    target: userCredentials.idUser,
                    set: { passwordHash, updateDate: new Date() },
                });

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'SECURITY',
                description: 'User password set/updated',
                entityType: 'users',
                entityId: idUser,
                actorType: 'user',
                actorId: idUser,
            });
        } catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: `Failed to set user password for ${idUser}`,
                entityType: 'users',
                entityId: idUser,
                actorType: 'user',
                actorId: idUser,
                metadata: { error: err.message },
            });
            throw err;
        }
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
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: 'User login failed: invalid credentials',
                entityType: 'users',
                metadata: { attemptedEmail: email, reason: 'unknown_email' },
            });
            throw new UnauthorizedException('Invalid credentials');
        }

        const isValid = await verifyPassword(row.passwordHash, password);
        if (!isValid) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: 'User login failed: invalid credentials',
                entityType: 'users',
                entityId: row.idUser,
                actorType: 'user',
                actorId: row.idUser,
                metadata: { reason: 'wrong_password' },
            });
            throw new UnauthorizedException('Invalid credentials');
        }

        const { passwordHash, ...user } = row;
        return user;
    }
}