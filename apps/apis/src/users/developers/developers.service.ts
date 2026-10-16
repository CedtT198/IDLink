import { ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { DRIZZLE, type DrizzleDB } from "../../database/database.module";
import { CreateUserDto } from "../dto/create-user.dto";
import { UpdateUserDto } from "../dto/update-user.dto";
import { DeveloperRow, developers, NewDeveloperRow } from "./developers.schema";
import { LogsService } from "../../logs/logs.service";
import { AuthenticatedActor } from "../../auth/decorator/current-actor.decorator";
import { UpdateDeveloperDto } from "./dto/update-developer.dto";

export type DeveloperUpdate = Partial<
    Omit<NewDeveloperRow, 'idDeveloper' | 'creationDate' | 'updateDate'>
>;

@Injectable()
export class DevelopersService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService
    ) {}


    async findByEmail(email: string): Promise<DeveloperRow> {
        const [dev] = await this.db
            .select()
            .from(developers)
            .where(eq(developers.email, email));

        return dev ?? null;
    }

    async findById(idDev: string): Promise<DeveloperRow> {
        const [dev] = await this.db
            .select()
            .from(developers)
            .where(eq(developers.idDeveloper, idDev));

        // if (!dev) {
        //     throw new NotFoundException(`Developer with ID:${idDev} not found.`);
        // }
        return dev ?? null;
    }
    
    async create(dto: CreateUserDto): Promise<DeveloperRow> {
        try {
            const [developer] = await this.db
                .insert(developers)
                .values(dto as NewDeveloperRow)
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Created developer account "${developer.email}"`,
                entityType: 'developers',
                entityId: developer.idDeveloper,
                actorType: 'developer',
                actorId: developer.idDeveloper,
            });
            return developer;
        }
        catch (err: any) {
            console.log('ERROR CREATING DEV\n');
            const pgCode = err.code ?? err.cause?.code;

            if (pgCode === '23505') {
                // LOGS
                await this.logsService.record({
                    status: 'FAILURE',
                    type: 'API_OPERATION',
                    description: `Failed because this email has already an existing account: "${dto.email}".`,
                    entityType: 'developers',
                    actorType: 'developer',
                    metadata: { error: err.message, code: pgCode },
                });
                throw new ConflictException('This email has already an existing account.');
            }

            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create developer "${dto.email}"`,
                entityType: 'developers',
                actorType: 'developer',
                metadata: { error: err.message, code: pgCode },
            });
            console.error('Failed to create developer', err);
            throw new InternalServerErrorException('Unable to create developer.');
        }
    }
    
    async update(idDev: string, dto: DeveloperUpdate, actor: AuthenticatedActor): Promise<DeveloperRow> {
        await this.findById(idDev);

        try {
            const [updated] = await this.db
                .update(developers)
                .set({ ...dto, updateDate: new Date() })
                .where(eq(developers.idDeveloper, idDev))
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Updated developer "${updated.email}"`,
                entityType: 'developers',
                entityId: idDev,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { changes: dto },
            });

            return updated;
        }
        catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to update developer ${idDev}`,
                entityType: 'developers',
                entityId: idDev,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
}