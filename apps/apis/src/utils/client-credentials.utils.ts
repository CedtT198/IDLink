import { randomBytes } from 'crypto';

export function generateClientId(): string {
    return `cid_${randomBytes(16).toString('hex')}`;
}

export function generateClientSecret(): string {
    return `cs_${randomBytes(32).toString('base64url')}`;
}
