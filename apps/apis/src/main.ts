import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Catch, NotFoundException, ExceptionFilter, ArgumentsHost, ValidationPipe } from '@nestjs/common';
import { Request, Response } from 'express';
import passport from 'passport';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { HybridValidationPipe } from './utils/hydra-validation';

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
    const app = await NestFactory.create(AppModule);
    
    app.use(cookieParser());
    
    app.enableCors({
        origin: [
            process.env.DASHBOARD_FRONT_URL,
            process.env.PUBLIC_AUTH_FRONT_URL,
        ],
        credentials: true,
    });
    // REGLER PROBLEME CORS
    
    const config = new DocumentBuilder()
        .setTitle('IAM/SSO API')
        .setDescription('Identity an Access Management API')
        .setVersion('1.0')
        .addBearerAuth()
        .addCookieAuth('access_token')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    const cleanedDocument = cleanupOpenApiDoc(document);
    
    SwaggerModule.setup('api-docs', app, cleanedDocument);

    app.use(passport.initialize());
    app.useGlobalFilters(new NotFoundExceptionFilter());
    app.useGlobalPipes(new HybridValidationPipe());
    // app.useGlobalPipes(
    //     new ValidationPipe({
    //         whitelist: true,
    //         forbidNonWhitelisted: true,
    //         transform: true,
    //     }),
    // );

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT', 3000);
    await app.listen(port);
}

bootstrap();