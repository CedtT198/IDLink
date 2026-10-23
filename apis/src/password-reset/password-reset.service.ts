import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { MailService } from '../mail-verification/mail.service';
import { CredentialsService } from '../credentials/credentials.service';
import { DevelopersService } from '../users/developers/developers.service';
import { LogsService } from '../logs/logs.service';
import { DEFAULT_PASSWORD_RESET_EMAIL_TEMPLATE, interpolate, renderEmailHtml, renderEmailText } from '../design/email-template/email-template.model';
import { SessionStoreService } from '../auth/redis/session-store.service';


interface ResetTokenPayload {
    sub: string;
    purpose: 'password_reset'; 
    exp: number;
}

@Injectable()
export class PasswordResetService {
    private readonly TOKEN_TTL_MS = process.env.PASSWORD_RESET_TOKEN_TTL ? parseInt(process.env.PASSWORD_RESET_TOKEN_TTL) * 60 * 1000 : 3 * 60 * 1000;

    constructor(
        private readonly config: ConfigService,
        private readonly mailService: MailService,
        private readonly logsService: LogsService,
        private readonly devService: DevelopersService,
        private readonly credentialsService: CredentialsService,
        private readonly sessionStore: SessionStoreService,
    ) {}

    async requestReset(email: string): Promise<void> {
        const dev = await this.devService.findByEmail(email);
        if (!dev) return;

        const devEmail = dev.email!;
        try {
            const frontUrl = this.config.get<string>('DASHBOARD_FRONT_URL') ?? 'http://localhost:5173';
            const token = this.sign({ sub: dev.idDeveloper, purpose: 'password_reset', exp: Date.now() + this.TOKEN_TTL_MS });

            const vars = {
                firstName: dev.firstName ?? '',
                name: dev.name ?? '',
                email: devEmail,
                // NOTE: renderEmailHtml lit toujours la clé "verificationLink" pour le lien du bouton,
                // quel que soit le contenu du template — d'où ce nom, même si c'est un lien de reset.
                verificationLink: `${frontUrl}/reset-password?token=${encodeURIComponent(token)}`,
            };

            const template = DEFAULT_PASSWORD_RESET_EMAIL_TEMPLATE;

            await this.mailService.send({
                to: devEmail,
                subject: interpolate(template.content.subject, vars),
                html: renderEmailHtml(template, vars),
                text: renderEmailText(template, vars),
            });

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'SYSTEM',
                description: `Sent password reset email to "${devEmail}"`,
                entityType: 'developers',
                entityId: dev.idDeveloper,
                idDeveloper: dev.idDeveloper,
            });
        } catch (err: any) {
            console.error('Failed to send password reset email', err);
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SYSTEM',
                description: `Failed to send password reset email to "${devEmail}"`,
                entityType: 'developers',
                entityId: dev.idDeveloper,
                idDeveloper: dev.idDeveloper,
                metadata: { error: err?.message },
            });
        }
    }

    async resetPassword(token: string, newPassword: string): Promise<string> {
        console.log('RESET PASSWORD INSIDE FUNC CALLED');
        
        const frontUrl = this.config.get<string>('DASHBOARD_FRONT_URL') ?? 'http://localhost:5173';
        const payload = this.verify(token);
        
        const tokenHash = createHash('sha256').update(token).digest('hex');
        const ttlSeconds = Math.max(1, Math.ceil((payload.exp - Date.now()) / 1000));
        const firstUse = await this.sessionStore.client.set(`pwreset-used:${tokenHash}`, '1', 'EX', ttlSeconds, 'NX');
        if (firstUse !== 'OK') {
            throw new BadRequestException('This reset link has already been used. Please request a new one.');
        }
        await this.credentialsService.setDevPassword(payload.sub, newPassword);
        return `${frontUrl}/login`;
    }



    private secret(): string {
        return this.config.getOrThrow<string>('EMAIL_VERIFICATION_SECRET');
    }

    private hmac(data: string): Buffer {
        return createHmac('sha256', this.secret()).update(data).digest();
    }

    private sign(payload: ResetTokenPayload): string {
        const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
        return `${body}.${this.hmac(body).toString('base64url')}`;
    }

    private verify(token: string): ResetTokenPayload {
        const [body, signature, ...rest] = (token ?? '').split('.');
        if (!body || !signature || rest.length > 0) {
            console.log(`Malformed token.`);
            throw new InternalServerErrorException(`Malformed token.`);
        }


        const expected = this.hmac(body);
        const received = Buffer.from(signature, 'base64url');
        if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
            console.log(`Invalid token signature.`);
            throw new InternalServerErrorException('Invalid token signature.');
        }

        const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as ResetTokenPayload;
        if (payload.purpose !== 'password_reset') {
            console.log(`Wrong token purpose.`);
            throw new InternalServerErrorException('Wrong token purpose.');
        }
        if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number') {
            console.log(`Invalid token payload.`);
            throw new NotFoundException('Invalid token payload.');
        }
        if (payload.exp < Date.now()) {
            console.log(`Link expired.`);
            throw new NotFoundException('Link expired. Please request a new password reset link.');
        }

        return payload;
    }
}