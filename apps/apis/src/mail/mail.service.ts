import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';

export interface SendMailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

/**
 * Envoi d'emails via SMTP. Configuration par variables d'environnement :
 * SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM.
 * En local, Mailpit (docker-compose) reçoit les emails sur le port 1025 (UI : http://localhost:8025).
 */
@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);
    private readonly transporter: Transporter | null;
    private readonly from: string;

    constructor(config: ConfigService) {
        this.from = config.get<string>('MAIL_FROM') ?? '"IDLink" <no-reply@idlink.local>';

        const host = config.get<string>('SMTP_HOST');
        if (!host) {
            this.transporter = null;
            this.logger.warn('SMTP_HOST is not set: emails cannot be sent.');
            return;
        }

        const user = config.get<string>('SMTP_USER');
        this.transporter = createTransport({
            host,
            port: Number(config.get<string>('SMTP_PORT') ?? 587),
            secure: config.get<string>('SMTP_SECURE') === 'true',
            auth: user ? { user, pass: config.get<string>('SMTP_PASS') } : undefined,
        });
    }

    /** Envoie un email. Lève une erreur si l'envoi échoue ou si le SMTP n'est pas configuré. */
    async send({ to, subject, html, text }: SendMailOptions): Promise<void> {
        if (!this.transporter) {
            throw new Error('SMTP is not configured (missing SMTP_HOST).');
        }

        await this.transporter.sendMail({
            from: this.from,
            to,
            subject: subject.replace(/[\r\n]+/g, ' ').trim(),
            html,
            text,
        });
    }
}
