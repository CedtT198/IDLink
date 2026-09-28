import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';

export interface SendMailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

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
            port: Number(config.get<string>('SMTP_PORT') ?? 587), // 587 is for mailpit by default, change later cause not the case anymore
            secure: config.get<string>('SMTP_SECURE') === 'true',
            auth: user ? { user, pass: config.get<string>('SMTP_PASS') } : undefined,
        });
    }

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
