import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

/**
 * Filtre global : aucune erreur interne (stack trace, message SQL, erreur axios/Hydra...) ne doit fuiter
 * vers le client. Les HttpException (400, 401, 403, 404, 429...) sont renvoyées telles quelles ;
 * tout le reste devient un 500 générique, et le détail est loggé côté serveur uniquement.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger('Exceptions');

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse<Response>();
        const req = ctx.getRequest<Request>();

        if (res.headersSent) return;

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const body = exception.getResponse();
            if (status >= 500) {
                this.logger.error(`${req.method} ${req.path} -> ${status}: ${exception.message}`, exception.stack);
            }
            const payload = typeof body === 'string' ? { statusCode: status, message: body } : (body as Record<string, unknown>);
            // Format historique conservé pour les 404 (ancien NotFoundExceptionFilter de main.ts)
            if (status === HttpStatus.NOT_FOUND) {
                return res.status(status).json({ statusCode: status, message: exception.message, path: req.url });
            }
            return res.status(status).json(payload);
        }

        // Erreurs 4xx issues d'Express / body-parser (corps trop gros -> 413, JSON malformé -> 400...) :
        // ce ne sont pas des HttpException Nest mais elles portent un `status` et un flag `expose`.
        const err = exception as { status?: unknown; statusCode?: unknown; expose?: boolean; message?: string };
        const httpStatus = typeof err?.status === 'number' ? err.status : typeof err?.statusCode === 'number' ? err.statusCode : undefined;
        if (httpStatus !== undefined && httpStatus >= 400 && httpStatus < 500) {
            return res.status(httpStatus).json({ statusCode: httpStatus, message: err.expose ? err.message : 'Bad request' });
        }

        this.logger.error(
            `${req.method} ${req.path} -> 500: ${exception instanceof Error ? exception.message : String(exception)}`,
            exception instanceof Error ? exception.stack : undefined,
        );
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'Internal server error',
        });
    }
}
