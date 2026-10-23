import { ConflictException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

describe('UsersService', () => {
  let db: any; let logs: any; let service: UsersService;
  beforeEach(() => { logs = { record: jest.fn<() => Promise<void>>().mockResolvedValue(undefined) }; db = {}; service = new UsersService(db, logs, {} as any); });
  it('creates a user and records a success event', async () => {
    const user = { idUser: 'u1', email: 'person@example.com' };
    db.insert = jest.fn(() => ({ values: jest.fn(() => ({ returning: jest.fn<() => Promise<Array<typeof user>>>().mockResolvedValue([user]) })) }));
    await expect(service.create({ email: user.email } as any)).resolves.toEqual(user);
    expect(logs.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS', entityType: 'users', entityId: 'u1' }));
  });
  it('maps duplicate email database errors to ConflictException', async () => {
    db.insert = jest.fn(() => ({ values: () => ({ returning: () => Promise.reject({ code: '23505', message: 'duplicate' }) }) }));
    await expect(service.create({ email: 'person@example.com' } as any)).rejects.toThrow(ConflictException);
    expect(logs.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'FAILURE' }));
  });
  it('maps unexpected creation failures to InternalServerErrorException', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    db.insert = jest.fn(() => ({ values: () => ({ returning: () => Promise.reject(new Error('db down')) }) }));
    await expect(service.create({ email: 'person@example.com' } as any)).rejects.toThrow(InternalServerErrorException);
    jest.restoreAllMocks();
  });
  it('finds a user by id and returns null when absent', async () => {
    db.select = jest.fn(() => ({ from: () => ({ where: async () => [] }) }));
    await expect(service.findById('missing')).resolves.toBeNull();
  });
  it('finds a user by email', async () => {
    const user = { idUser: 'u1', email: 'person@example.com' };
    db.select = jest.fn(() => ({ from: () => ({ where: async () => [user] }) }));
    await expect(service.findByEmail(user.email)).resolves.toEqual(user);
  });
  it('returns paginated results and caps page size at 100', async () => {
    const items = [{ idUser: 'u1' }];
    const itemQuery = { where: jest.fn().mockReturnThis(), limit: jest.fn().mockReturnThis(), offset: jest.fn<(offset: number) => Promise<typeof items>>().mockResolvedValue(items) };
    const countQuery = { from: jest.fn().mockReturnValue({ where: jest.fn<() => Promise<Array<{ total: string }>>>().mockResolvedValue([{ total: '125' }]) }) };
    db.select = jest.fn().mockReturnValueOnce({ from: jest.fn().mockReturnValue(itemQuery) }).mockReturnValueOnce(countQuery);
    const result = await service.findAll(2, 500);
    expect(result.items).toEqual(items);
    expect(result.meta).toEqual({ page: 2, limit: 100, total: 125, totalPages: 2 });
    expect(itemQuery.limit).toHaveBeenCalledWith(100);
    expect(itemQuery.offset).toHaveBeenCalledWith(100);
  });
  it('throws when email is not found in a tenant', async () => {
    db.selectDistinct = jest.fn(() => ({ from: () => ({ innerJoin: jest.fn().mockReturnThis(), where: async () => [] }) }));
    await expect(service.findByEmailInTenant('person@example.com', 'tenant-1')).rejects.toThrow(NotFoundException);
  });
  it('returns tenant membership boolean', async () => {
    db.select = jest.fn(() => ({ from: () => ({ innerJoin: jest.fn().mockReturnThis(), where: () => ({ limit: async () => [{ idApplication: 'app-1' }] }) }) }));
    await expect(service.belongsToTenant('u1', 'tenant-1')).resolves.toBe(true);
  });
});

