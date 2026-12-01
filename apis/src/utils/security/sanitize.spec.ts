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