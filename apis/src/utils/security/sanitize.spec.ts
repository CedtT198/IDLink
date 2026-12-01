import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { pickAllowed, toBoundedInt, toSafeString, UPDATE_FIELDS } from './sanitize';

describe('sanitize helpers', () => {
  let warnSpy: ReturnType<typeof jest.spyOn>;

  beforeEach(() => {
    warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('UPDATE_FIELDS whitelist', () => {
    const SENSITIVE = ['id', 'idTenant', 'email', 'emailVerified', 'password', 'passwordHash', 'clientId', 'clientSecret', 'roles'];

    it.each(Object.entries(UPDATE_FIELDS))('%s never allows sensitive/internal columns', (_resource, fields) => {
      for (const forbidden of SENSITIVE) {
        expect((fields as readonly string[]).includes(forbidden)).toBe(false);
      }
    });

    it.each(Object.entries(UPDATE_FIELDS))('%s has no duplicate or empty entries', (_resource, fields) => {
      expect(fields.length).toBeGreaterThan(0);
      expect(new Set(fields).size).toBe(fields.length);
      expect(fields.every((f) => f.length > 0)).toBe(true);
    });

    it('lets an application update its redirect URIs', () => {
      expect(UPDATE_FIELDS.APPLICATION).toContain('redirectUris');
    });
  });
  
  describe('pickAllowed', () => {
    it('keeps only whitelisted keys', () => {
      const result = pickAllowed({ name: 'Alice', emailVerified: true, idTenant: 'other' }, UPDATE_FIELDS.END_USER);
      expect(result).toEqual({ name: 'Alice' });
    });

    it('logs the dropped keys server-side', () => {
      pickAllowed({ name: 'Alice', emailVerified: true, idTenant: 'other' }, UPDATE_FIELDS.END_USER);
      expect(warnSpy).toHaveBeenCalledTimes(1);
      const message = String(warnSpy.mock.calls[0][0]);
      expect(message).toContain('emailVerified');
      expect(message).toContain('idTenant');
      expect(message).not.toContain('name,');
    });

    it('does not log anything when nothing is dropped', () => {
      pickAllowed({ name: 'Alice', firstName: 'A' }, UPDATE_FIELDS.END_USER);
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it('returns an empty object when nothing is allowed', () => {
      expect(pickAllowed({ role: 'admin' }, UPDATE_FIELDS.END_USER)).toEqual({});
    });

    it('returns an empty object for a missing dto without throwing', () => {
      expect(pickAllowed(undefined as unknown as object, UPDATE_FIELDS.END_USER)).toEqual({});
      expect(pickAllowed(null as unknown as object, UPDATE_FIELDS.END_USER)).toEqual({});
    });

    it('returns an empty object when the allow-list is empty', () => {
      expect(pickAllowed({ name: 'Alice' }, [])).toEqual({});
    });

    it('preserves falsy values (false, 0, empty string, null)', () => {
      const result = pickAllowed({ a: false, b: 0, c: '', d: null }, ['a', 'b', 'c', 'd']);
      expect(result).toEqual({ a: false, b: 0, c: '', d: null });
    });

    it('does not mutate the input dto', () => {
      const dto = { name: 'Alice', emailVerified: true };
      pickAllowed(dto, UPDATE_FIELDS.END_USER);
      expect(dto).toEqual({ name: 'Alice', emailVerified: true });
    });

    it('returns a new object', () => {
      const dto = { name: 'Alice' };
      expect(pickAllowed(dto, UPDATE_FIELDS.END_USER)).not.toBe(dto);
    });

    it('drops an own "__proto__" key coming from JSON.parse (prototype pollution attempt)', () => {
      const dto = JSON.parse('{"name":"Alice","__proto__":{"isAdmin":true}}');
      const result = pickAllowed(dto, UPDATE_FIELDS.END_USER) as Record<string, unknown>;
      expect(result).toEqual({ name: 'Alice' });
      expect(result.isAdmin).toBeUndefined();
      expect(({} as Record<string, unknown>).isAdmin).toBeUndefined();
    });

    it('ignores inherited properties of the dto', () => {
      const dto = Object.create({ name: 'inherited' }) as Record<string, unknown>;
      dto.firstName = 'Bob';
      expect(pickAllowed(dto, UPDATE_FIELDS.END_USER)).toEqual({ firstName: 'Bob' });
    });
  });
  
  describe('toBoundedInt', () => {
    it('parses a numeric string', () => {
      expect(toBoundedInt('5', 10, 1, 100)).toBe(5);
    });

    it.each([undefined, null, '', 'abc', NaN, {}, true])('falls back for invalid value %p', (value) => {
      expect(toBoundedInt(value, 10, 1, 100)).toBe(10);
    });

    it('falls back for an array (e.g. ?limit[]=5), even a single numeric one', () => {
      expect(toBoundedInt([], 10, 1, 100)).toBe(10);
      expect(toBoundedInt(['5'], 10, 1, 100)).toBe(10);
    });

    it('falls back for real numbers: only query strings are accepted', () => {
      expect(toBoundedInt(5, 10, 1, 100)).toBe(10);
    });

    it('clamps to the minimum', () => {
      expect(toBoundedInt('0', 10, 1, 100)).toBe(1);
      expect(toBoundedInt('-50', 10, 1, 100)).toBe(1);
    });

    it('clamps to the maximum', () => {
      expect(toBoundedInt('100000', 10, 1, 100)).toBe(100);
    });

    it('accepts the bounds themselves', () => {
      expect(toBoundedInt('1', 10, 1, 100)).toBe(1);
      expect(toBoundedInt('100', 10, 1, 100)).toBe(100);
    });

    it('truncates decimals and ignores trailing garbage (parseInt semantics)', () => {
      expect(toBoundedInt('12.9', 10, 1, 100)).toBe(12);
      expect(toBoundedInt('7abc', 10, 1, 100)).toBe(7);
    });

    it('does not apply the bounds to the fallback value', () => {
      expect(toBoundedInt('nope', 500, 1, 100)).toBe(500);
    });
  });
  
  describe('toSafeString', () => {
    it('returns a normal string untouched', () => {
      expect(toSafeString('hello')).toBe('hello');
    });

    it('returns undefined for an empty string', () => {
      expect(toSafeString('')).toBeUndefined();
    });

    it.each([undefined, null, 42, true, {}])('returns undefined for non-string %p', (value) => {
      expect(toSafeString(value)).toBeUndefined();
    });

    it('returns undefined for an array (?search[]=a), not its first element', () => {
      expect(toSafeString(['a'])).toBeUndefined();
      expect(toSafeString(['a', 'b'])).toBeUndefined();
    });

    it('truncates to 100 chars by default', () => {
      expect(toSafeString('x'.repeat(250))).toHaveLength(100);
    });

    it('honours a custom max length', () => {
      expect(toSafeString('abcdef', 3)).toBe('abc');
    });

    it('keeps a string that is exactly at the limit', () => {
      expect(toSafeString('abc', 3)).toBe('abc');
    });

    it('keeps whitespace-only strings (no trimming)', () => {
      expect(toSafeString('   ')).toBe('   ');
    });
  });
});
