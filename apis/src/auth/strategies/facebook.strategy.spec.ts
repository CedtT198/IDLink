import passport from 'passport';
import { Profile } from 'passport-facebook';
import { FacebookStrategy } from './facebook.strategy';
 
const buildProfile = (overrides: Partial<Profile> = {}): Profile =>
    ({
        id: 'fb-123',
        displayName: 'Jean Dupont',
        emails: [{ value: 'jean@example.com' }],
        name: { givenName: 'Jean', familyName: 'Dupont' },
        photos: [{ value: 'https://example.com/avatar.jpg' }],
        ...overrides,
    }) as Profile;