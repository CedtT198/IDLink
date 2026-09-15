import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { DRIZZLE, type DrizzleDB } from "../database/database.module";
import { NewRefreshToken, RefreshToken, refreshTokens } from "./refresh-tokens.schema";
import { eq } from "drizzle-orm";
import { CreateTokenDto } from "./create-token.dto";
import { UpdateTokenDto } from "./update-token.dto";

@Injectable()
export class RefreshTokensService{
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    
    async create(dto: CreateTokenDto): Promise<RefreshToken> {
        try {
            const [token] = await this.db
            .insert(refreshTokens)
            .values(dto as NewRefreshToken)
            .returning();
            return token;
        } catch (err: any) {
            throw err;
        }
    }

    async findById(idRefreshToken: string): Promise<RefreshToken> {
        const [token] = await this.db
            .select()
            .from(refreshTokens)
            .where(eq(refreshTokens.idRefreshToken, idRefreshToken));

        // if (!token) {
        //     throw new NotFoundException(`RefreshToken ${idRefreshToken} not found.`);
        // }
        return token ?? null;
    }

    async update(idRefreshToken: string, dto: UpdateTokenDto): Promise<RefreshToken> {
        await this.findById(idRefreshToken);

        const [updated] = await this.db
            .update(refreshTokens)
            .set(dto)
            .where(eq(refreshTokens.idRefreshToken, idRefreshToken))
            .returning();

        return updated;
    }

    async delete(idRefreshToken: string): Promise<void> {
        // await this.findById(idRefreshToken);
        await this.db.delete(refreshTokens).where(eq(refreshTokens.idRefreshToken, idRefreshToken));
    }
}