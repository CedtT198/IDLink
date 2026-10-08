import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Catch, NotFoundException, ExceptionFilter, ArgumentsHost, ValidationPipe, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import passport from 'passport';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { HybridValidationPipe } from './utils/hydra-validation';
import { NestExpressApplication } from '@nestjs/platform-express';

const isProd = ['prod', 'production'].includes(process.env.NODE_ENV ?? '');


/**
 * TRUST_PROXY : à renseigner dès que l'API est derrière un reverse proxy / load balancer (nginx, Traefik, ALB...).
 * Sans ça, req.ip = IP du proxy => le rate limiting verrait UN SEUL client pour tout le monde.
 *   - "false" (défaut) : pas de proxy, on utilise l'IP de la socket
 *   - "1", "2"...      : nombre de proxys de confiance devant l'API (recommandé)
 *   - "loopback", "10.0.0.0/8"... : liste de proxys de confiance
 * Ne JAMAIS mettre "true" si l'API est joignable directement : n'importe qui pourrait forger X-Forwarded-For.
 */
function parseTrustProxy(raw: string | undefined): boolean | number | string {
    if (!raw || raw === 'false') return false;
    if (raw === 'true') return true;
    if (/^\d+$/.test(raw)) return parseInt(raw, 10);
    return raw;
}


@Catch(NotFoundException)
class NotFoundExceptionFilter implements ExceptionFilter {
    catch(exception: NotFoundException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        response.status(404).json({
            statusCode: 404,
            message: exception.message,
            path: request.url,
        });
    }
}

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    const logger = new Logger('Bootstrap');

    app.set('trust proxy', parseTrustProxy(process.env.TRUST_PROXY));
    app.enableShutdownHooks();
    
    // En-têtes de sécurité (HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, suppression de X-Powered-By...).
    // La CSP stricte de helmet bloque l'UI Swagger (scripts inline) : on ne la garde qu'en production, où Swagger est désactivé.
    app.use(
        helmet({
            contentSecurityPolicy: isProd ? undefined : false,
            crossOriginResourcePolicy: { policy: 'same-site' },
        }),
    );
    
    // Limite la taille des corps de requête (défaut Express = 100kb ; 1mb pour laisser passer les templates email / designs).
    app.useBodyParser('json', { limit: '1mb' });
    app.useBodyParser('urlencoded', { limit: '1mb', extended: true });
    
    app.use(cookieParser());
    
    app.enableCors({
        origin: [
            process.env.DASHBOARD_FRONT_URL,
            process.env.PUBLIC_AUTH_FRONT_URL,
        ].filter((url): url is string => Boolean(url)),
        credentials: true,
    });
    // REGLER PROBLEME CORS
    
    if (!isProd || process.env.ENABLE_SWAGGER === 'true') {
        const config = new DocumentBuilder()
            .setTitle('IAM/SSO API')
            .setDescription('Identity an Access Management API')
            .setVersion('1.0')
            .addBearerAuth()
            .addCookieAuth('access_token')
            .build();

        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('api-docs', app, cleanupOpenApiDoc(document));
    }

    app.use(passport.initialize());
    app.useGlobalFilters(new NotFoundExceptionFilter());
    app.useGlobalPipes(new HybridValidationPipe());

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT', 3000);
    await app.listen(port);
    logger.log(`API started on port ${port} (${isProd ? 'production' : 'développement'})`);
}

bootstrap();
