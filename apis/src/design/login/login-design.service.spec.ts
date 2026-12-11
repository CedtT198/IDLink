import { InternalServerErrorException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../../database/database.module';
import { LogsService } from '../../logs/logs.service';
import { loginDesigns } from './login-design.schema';
import { LoginDesignService } from './login-design.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'set', 'values', 'returning'];

