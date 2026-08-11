import { Module } from "@nestjs/common";
import { UsersService } from "../user/users.service";

@Module({
    imports: [UsersService],
})
export class AuthModule {}