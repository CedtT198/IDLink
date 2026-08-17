import { Module } from "@nestjs/common";
import { RefreshTokensService } from "./refresh-tokens.service";

@Module({
    imports: [],
    providers: [RefreshTokensService]
})
export class RefreshTokensModule {}