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
  
  it.each([
    'javascript://alert(1)',
    'JavaScript://alert(1)',
    'data://text/html;base64,PHNjcmlwdD4=',
    'vbscript://x',
    'file:///etc/passwd',
    'FILE:///etc/passwd',
  ])('rejects the dangerous scheme in %s', (uri) => {
    expect(REDIRECT_URI_REGEX.test(uri)).toBe(false);
  });
  
  it.each([
    ['empty string', ''],
    ['no scheme', 'example.com/callback'],
    ['protocol-relative', '//example.com/callback'],
    ['single slash after scheme', 'https:/example.com'],
    ['nothing after ://', 'https://'],
    ['space inside', 'https://exa mple.com'],
    ['leading space', ' https://example.com'],
    ['trailing space', 'https://example.com '],
    ['trailing newline', 'https://example.com\n'],
    ['scheme starting with a digit', '1app://callback'],
    ['scheme without :// (javascript: style)', 'javascript:alert(1)'],
  ])('rejects %s', (_label, uri) => {
    expect(REDIRECT_URI_REGEX.test(uri)).toBe(false);
  });
  
  it('only blocks the exact forbidden schemes, not look-alike ones', () => {
    expect(REDIRECT_URI_REGEX.test('datastore://cb')).toBe(true);
    expect(REDIRECT_URI_REGEX.test('filesync://cb')).toBe(true);
  });
  
  it('has no global flag, so repeated test() calls are stateless', () => {
    expect(REDIRECT_URI_REGEX.global).toBe(false);
    expect(REDIRECT_URI_REGEX.test('https://a.com')).toBe(true);
    expect(REDIRECT_URI_REGEX.test('https://a.com')).toBe(true);
  });
});

describe('REDIRECT_URI_MESSAGE', () => {
  it('mentions every forbidden scheme', () => {
    for (const scheme of ['javascript:', 'data:', 'vbscript:', 'file:']) {
      expect(REDIRECT_URI_MESSAGE).toContain(scheme);
    }
  });
});
