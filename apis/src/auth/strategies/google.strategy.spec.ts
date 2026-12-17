Google.strategy.spec
 · TS
import passport from 'passport';
import { Profile } from 'passport-google-oauth20';
import { GoogleStrategy } from './google.strategy';
 
const buildProfile = (overrides: Partial<Profile> = {}): Profile =>
    ({
        id: 'g-123',
        displayName: 'Jean Dupont',
        emails: [{ value: 'jean@example.com', verified: true }],
        name: { givenName: 'Jean', familyName: 'Dupont' },
        photos: [{ value: 'https://example.com/avatar.jpg' }],
        ...overrides,
    }) as Profile;
 

    