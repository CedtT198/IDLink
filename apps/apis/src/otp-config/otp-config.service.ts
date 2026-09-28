import { Inject, Injectable } from '@nestjs/common';
import { eq } from "drizzle-orm";
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { OTPConfigRow, otpConfig, NewOTPConfigRow } from './otp-config.schema';

@Injectable()
export class OTPConfigService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
    ) {}

    async create(dto: {idApplication: string, duration: number}): Promise<OTPConfigRow> {
        const [otpConf] = await this.db
            .insert(otpConfig)
            .values({ ...dto as NewOTPConfigRow })
            .returning();

        return otpConf;
    }

    async findByApplicationId(idApplication: string): Promise<OTPConfigRow> {
        const [otpConf] = await this.db
            .select()
            .from(otpConfig)
            .where(eq(otpConfig.idApplication, idApplication));
        return otpConf;
    }
}
