import { describe, expect, it } from '@jest/globals';
import { REDIRECT_URI_MESSAGE, REDIRECT_URI_REGEX } from './validation';

describe('REDIRECT_URI_REGEX', () => {
  it.each([
    'https://example.com/callback',
    'https://example.com',
    'http://localhost:3000/callback',
    'http://127.0.0.1:8080/cb?x=1#frag',
    'monapp://callback',
    'com.example.app://oauth/redirect',
    'my-app+v2://cb',
    'HTTPS://EXAMPLE.COM/CB',
  ])('accepts %s', (uri) => {
    expect(REDIRECT_URI_REGEX.test(uri)).toBe(true);
  });
  