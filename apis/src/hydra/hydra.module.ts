import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HydraAdminService } from './hydra-admin.service';

export const HYDRA_DEVELOPER_SERVICE = Symbol('HYDRA_DEVELOPER_SERVICE');
export const HYDRA_PUBLIC_SERVICE = Symbol('HYDRA_PUBLIC_SERVICE');

@Module({
    providers: [
        {
            provide: HYDRA_DEVELOPER_SERVICE,
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => new HydraAdminService({
                adminUrl: configService.getOrThrow<string>('HYDRA_DEVELOPER_ADMIN_URL'),
                publicUrl: configService.getOrThrow<string>('HYDRA_DEVELOPER_PUBLIC_URL'),
                clientId: configService.get<string>('HYDRA_DEVELOPER_CLIENT_ID') ?? '',
                clientSecret: configService.get<string>('HYDRA_DEVELOPER_CLIENT_SECRET') ?? '',
                redirectUri: configService.getOrThrow<string>('HYDRA_DEVELOPER_REDIRECT_URI'),
            }),
        },

        {
            provide: HYDRA_PUBLIC_SERVICE,
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => new HydraAdminService({
                adminUrl: configService.getOrThrow<string>('HYDRA_PUBLIC_ADMIN_URL'),
                publicUrl: configService.getOrThrow<string>('HYDRA_PUBLIC_PUBLIC_URL'),
                clientId: configService.get<string>('HYDRA_PUBLIC_CLIENT_ID') ?? '',
                clientSecret: configService.get<string>('HYDRA_PUBLIC_CLIENT_SECRET') ?? '',
                redirectUri: configService.getOrThrow<string>('HYDRA_PUBLIC_REDIRECT_URI'),
            }),
        },
    ],

    exports: [
        HYDRA_DEVELOPER_SERVICE,
        HYDRA_PUBLIC_SERVICE,
    ],
})
export class HydraModule {}