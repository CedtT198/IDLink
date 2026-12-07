import { BadRequestException, GoneException, HttpException, UnauthorizedException } from '@nestjs/common';
import { OAuth2Api } from '@ory/client';
import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { HydraAdminService } from './hydra-admin.service';

const config = {
  adminUrl: 'http://hydra:4445',
  publicUrl: 'http://hydra:4444',
  clientId: 'client-id',
  clientSecret: 'client-secret',
  redirectUri: 'http://app.test/callback',
};
const basicAuth = { username: 'client-id', password: 'client-secret' };
const formHeaders = { 'Content-Type': 'application/x-www-form-urlencoded' };

/** Minimal fetch() responses. */
const ok = (data: unknown = {}): any => ({
  ok: true,
  status: 200,
  json: async () => data,
  text: async () => JSON.stringify(data),
});
const failure = (status: number, text = ''): any => ({
  ok: false,
  status,
  text: async () => text,
  json: async () => {
    throw new Error('not json');
  },
});
const rejectionOf = (promise: Promise<unknown>): Promise<any> =>
  promise.then(
    () => {
      throw new Error('expected the promise to reject');
    },
    (error) => error,
  );

  