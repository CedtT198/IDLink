import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HYDRA_DEVELOPER_CONFIG, HYDRA_PUBLIC_CONFIG, HydraAdminService } from './hydra-admin.service';

export const HYDRA_DEVELOPER_SERVICE = Symbol('HYDRA_DEVELOPER_SERVICE');
export const HYDRA_PUBLIC_SERVICE = Symbol('HYDRA_PUBLIC_SERVICE');


@Module({
    providers: [
            {
                provide: HYDRA_DEVELOPER_SERVICE,
                useFactory: () => new HydraAdminService(HYDRA_DEVELOPER_CONFIG),
            },
            {
                provide: HYDRA_PUBLIC_SERVICE,
                useFactory: () => new HydraAdminService(HYDRA_PUBLIC_CONFIG),
            },
        ],
    exports: [HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE],
})
export class HydraModule {}
