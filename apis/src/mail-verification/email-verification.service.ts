import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';
import { MailService } from './mail.service';
import { LogsService } from '../logs/logs.service';
import { DevelopersService } from '../users/developers/developers.service';
import type { DeveloperRow } from '../users/developers/developers.schema'; 
import { DEFAULT_EMAIL_TEMPLATE, interpolate, renderEmailHtml, renderEmailText } from '../design/email-template/email-template.model';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { UserRow } from '../users/users.schema';

interface VerificationPayload {
    sub: string; // idDeveloper
    email: string;
    exp: number; // timestamp ms
}

type VerificationTarget = {
    kind: 'developer' | 'end-user';
    id: string; // idDeveloper ou idUser
    email: string;
    firstName?: string | null;
    name?: string | null;
};

@Injectable()
export class EmailVerificationService {
    private readonly TOKEN_TTL_MS = process.env.EMAIL_VERIFICATION_TOKEN_TTL ? parseInt(process.env.EMAIL_VERIFICATION_TOKEN_TTL) * 60 * 1000 : 24 * 60 * 60 * 1000;

    constructor(
        @Inject(forwardRef(() => DevelopersService))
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
    async sendConfirmationEmail(target: VerificationTarget): Promise<void> {
        const devEmail = target.email!;
        try {
            const nestUrl = this.config.get<string>('NEST_URL') ?? 'http://localhost:3000';
            const token = this.sign({ sub: target.id, email: devEmail, exp: Date.now() + this.TOKEN_TTL_MS });

            const vars = {
                firstName: target.firstName ?? '',
                name: target.name ?? '',
                email: devEmail,
                verificationLink: `${nestUrl}/developers/verify-email?token=${encodeURIComponent(token)}`,
            };

            // TODO: pour utiliser le template sauvegardé par le développeur, remplacer par
            // EmailTemplatesService.get('developer_signup').config. Pour l'instant : toujours le défaut.
            const template = DEFAULT_EMAIL_TEMPLATE;

            await this.mailService.send({
                to: devEmail,
                subject: interpolate(template.content.subject, vars),
                html: renderEmailHtml(template, vars),
                text: renderEmailText(template, vars),
            });

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'SYSTEM',
                description: `Sent confirmation email to "${devEmail}"`,
                entityType: 'developers',
                entityId: target.id,
                idDeveloper: target.id,
            });
        } catch (err: any) {
            console.error('Failed to send confirmation email', err);
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SYSTEM',
                description: `Failed to send confirmation email to "${devEmail}"`,
                entityType: 'developers',
                entityId: target.id,
                idDeveloper: target.id,
                metadata: { error: err?.message },
            });
        }
    }

    async confirmAndGetRedirectUrl(token: string | undefined): Promise<string> {
        const frontUrl = this.config.get<string>('DASHBOARD_FRONT_URL') ?? 'http://localhost:5173';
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
