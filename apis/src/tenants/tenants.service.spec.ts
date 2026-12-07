Tenants.service.spec
 · TS
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { TenantsService } from './tenants.service';
 
/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'limit', 'offset', 'innerJoin', 'orderBy', 'set', 'values', 'returning'];
 
