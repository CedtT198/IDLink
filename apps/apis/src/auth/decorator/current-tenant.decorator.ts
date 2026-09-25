import { createParamDecorator, ExecutionContext, InternalServerErrorException } from '@nestjs/common';

export const CurrentTenant = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
    const req = ctx.switchToHttp().getRequest();
    if (!req.tenantId) {
        throw new InternalServerErrorException('CurrentTenant() used without TenantGuard on this route. Add TenantGuard to @UseGuards().',);
    }
    return req.tenantId;
});