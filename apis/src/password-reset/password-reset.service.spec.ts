import { createHash, createHmac } from 'crypto';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DEFAULT_PASSWORD_RESET_EMAIL_TEMPLATE } from '../design/email-template/email-template.model';
import { PasswordResetService } from './password-reset.service';

const SECRET = 'test-signing-secret';
const FRONT_URL = 'https://dash.test';
const NOW = 1_800_000_000_000;
const DEFAULT_TTL_MS = 3 * 60 * 1000;

