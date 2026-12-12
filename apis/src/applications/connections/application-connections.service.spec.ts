
import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../../database/database.module';
import { externalProviders } from '../../database/schemas';
import { LogsService } from '../../logs/logs.service';
import { applicationConnections } from './application-connections.schema';
import { ApplicationConnectionsService } from './application-connections.service';
 
/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'innerJoin', 'where', 'values', 'returning'];


















