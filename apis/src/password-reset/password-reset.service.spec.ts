import { createHash, createHmac } from 'crypto';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DEFAULT_PASSWORD_RESET_EMAIL_TEMPLATE } from '../design/email-template/email-template.model';
import { PasswordResetService } from './password-reset.service';

