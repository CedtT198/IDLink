import { Test } from '@nestjs/testing';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { LogsService } from '../logs/logs.service';
import { feedbacks } from './feedbacks.schema';
import { FeedbacksService } from './feedbacks.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['values', 'returning'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('FeedbacksService', () => {
  const dto: any = {
    idDeveloper: 'dev-1',
    email: 'alice@example.com',
    comment: 'The dashboard is great but the docs are thin',
    rating: 9,
  };
  const storedRow = { idFeedback: 'feedback-1', ...dto, creationDate: new Date(0) };

  let db: any;
  let logs: { record: jest.Mock<(...args: any[]) => Promise<unknown>> };
  let service: FeedbacksService;

  beforeEach(() => {
    db = { insert: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new FeedbacksService(db, logs as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });








