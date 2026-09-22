import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';
import { MailService } from '../../mail/mail.service';
import { LogsService } from '../../logs/logs.service';
import { DevelopersService } from './developers.service';
import type { DeveloperRow } from './developers.schema'; 
import { DEFAULT_EMAIL_TEMPLATE, interpolate, renderEmailHtml, renderEmailText } from '../../design/email-template/email-template.model';
import { AuthenticatedActor } from '../../auth/decorator/current-actor.decorator';

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 h (annoncé dans le template par défaut)

interface VerificationPayload {
    sub: string; // idDeveloper
    email: string;
    exp: number; // timestamp ms
}

@Injectable()
export class EmailVerificationService {
    constructor(
        private readonly config: ConfigService,
        private readonly mailService: MailService,
        private readonly logsService: LogsService,
        private readonly devService: DevelopersService,
    ) {}

    /**
     * Envoie l'email de confirmation à un développeur qui vient de s'inscrire.
     * Ne lève JAMAIS d'erreur : un problème d'envoi ne doit pas faire échouer l'inscription
     * (l'échec est enregistré dans les logs).
     */
    async sendConfirmationEmail(dev: DeveloperRow): Promise<void> {
        try {
            const nestUrl = this.config.get<string>('NEST_URL') ?? 'http://localhost:3000';
            const token = this.sign({ sub: dev.idDeveloper, email: dev.email, exp: Date.now() + TOKEN_TTL_MS });

            const vars = {
                firstName: dev.firstName ?? '',
                name: dev.name ?? '',
                email: dev.email,
                verificationLink: `${nestUrl}/developers/verify-email?token=${encodeURIComponent(token)}`,
            };

            // TODO: pour utiliser le template sauvegardé par le développeur, remplacer par
            // EmailTemplatesService.get('developer_signup').config. Pour l'instant : toujours le défaut.
            const template = DEFAULT_EMAIL_TEMPLATE;

            await this.mailService.send({
                to: dev.email,
                subject: interpolate(template.content.subject, vars),
                html: renderEmailHtml(template, vars),
                text: renderEmailText(template, vars),
            });

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'SYSTEM',
                description: `Sent confirmation email to "${dev.email}"`,
                entityType: 'developers',
                entityId: dev.idDeveloper,
                idDeveloper: dev.idDeveloper,
            });
        } catch (err: any) {
            console.error('Failed to send confirmation email', err);
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SYSTEM',
                description: `Failed to send confirmation email to "${dev.email}"`,
                entityType: 'developers',
                entityId: dev.idDeveloper,
                idDeveloper: dev.idDeveloper,
                metadata: { error: err?.message },
            });
        }
    }

    /**
     * Vérifie le token du lien de confirmation, marque l'email comme vérifié,
     * et renvoie l'URL du frontend vers laquelle rediriger le développeur.
     */
    async confirmAndGetRedirectUrl(token: string | undefined): Promise<string> {
        const frontUrl = this.config.get<string>('FRONT_URL') ?? 'http://localhost:5173';
        try {
            const payload = this.verify(token);
            const selfActor: AuthenticatedActor = { type: 'developer', id: payload.sub, roles: [] };
            await this.devService.update(payload.sub, { emailVerified: true }, selfActor);
            return `${frontUrl}/dashboard`;
        } catch (err: any) {
            console.error('Email confirmation failed:', err?.message);
            return `${frontUrl}/dashboard`;
        }
    }

    /* ---------------- token signé (HMAC-SHA256), sans stockage ---------------- */

    private secret(): string {
        return this.config.getOrThrow<string>('EMAIL_VERIFICATION_SECRET');
    }

    private hmac(data: string): Buffer {
        return createHmac('sha256', this.secret()).update(data).digest();
    }

    private sign(payload: VerificationPayload): string {
        const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
        return `${body}.${this.hmac(body).toString('base64url')}`;
    }

    private verify(token: string | undefined): VerificationPayload {
        const [body, signature, ...rest] = (token ?? '').split('.');
        if (!body || !signature || rest.length > 0) throw new Error('Malformed token.');

        const expected = this.hmac(body);
        const received = Buffer.from(signature, 'base64url');
        if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
            throw new Error('Invalid token signature.');
        }

        const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as VerificationPayload;
        if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number') throw new Error('Invalid token payload.');
        if (payload.exp < Date.now()) throw new Error('Token expired.');
        return payload;
    }
}
