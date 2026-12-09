import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { UsersConnectionService } from './users-connection.service';
import { usersConnection } from './users-connection.schema';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'values', 'onConflictDoUpdate', 'returning', 'set'];

