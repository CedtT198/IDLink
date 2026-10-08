import { ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerLimitDetail } from '@nestjs/throttler';

/**
 * Guard global de rate limiting.
 *  - le client est identifié par son IP (req.ip). Derrière un reverse proxy, configure TRUST_PROXY
 *    (voir main.ts) sinon toutes les requêtes auraient l'IP du proxy.
 *  - chaque dépassement est loggé (utile pour détecter du brute-force).
 */
@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
    private readonly rlLogger = new Logger('RateLimit');

    protected async getTracker(req: Record<string, any>): Promise<string> {
        return req.ip ?? req.socket?.remoteAddress ?? 'unknown';
    }

    protected async throwThrottlingException(context: ExecutionContext, detail: ThrottlerLimitDetail): Promise<void> {
        const req = context.switchToHttp().getRequest();
        this.rlLogger.warn(
            `429 ${req.method} ${req.route?.path ?? req.path} ip=${detail.tracker} hits=${detail.totalHits}/${detail.limit} blocked=${detail.isBlocked}`,
        );
        return super.throwThrottlingException(context, detail);
    }
}
