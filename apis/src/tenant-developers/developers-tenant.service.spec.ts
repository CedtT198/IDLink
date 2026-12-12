import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { logs as logsTable } from '../logs/logs.schema';
import { LogsService } from '../logs/logs.service';
import { developersTenant } from './developers-tenant.schema';
import { DevelopersTenantService } from './developers-tenant.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'limit', 'values', 'returning'];

