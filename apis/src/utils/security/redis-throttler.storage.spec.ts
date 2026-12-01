import { Logger } from '@nestjs/common';
import type Redis from 'ioredis';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { RedisThrottlerStorage } from './redis-throttler.storage';

describe('RedisThrottlerStorage', () => {
  const evalMock = jest.fn<(...args: unknown[]) => Promise<unknown>>();
  let storage: RedisThrottlerStorage;
  let errorSpy: ReturnType<typeof jest.spyOn>;