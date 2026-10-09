import { ConflictException, ForbiddenException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { RolesService } from './roles.service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

describe('RolesService', () => {
  const actor: any = { type: 'developer', id: 'dev-1', roles: [] };
  let db: any; let logs: any; let service: RolesService;
  beforeEach(() => {
    logs = { record: jest.fn(() => Promise.resolve()) };
    const selectRows: any[] = [];
    db = {
      select: jest.fn(() => ({ from: jest.fn(() => ({ where: jest.fn(() => Promise.resolve(selectRows.shift() ?? [])) })) })),
      insert: jest.fn(() => ({ values: jest.fn(() => ({ returning: jest.fn(() => Promise.resolve([{ idRole: 'role-1', idApplication: 'app-1', name: 'admin', description: 'Admin' }])), onConflictDoNothing: jest.fn(() => Promise.resolve(undefined)) })) })),
      delete: jest.fn(() => ({ where: jest.fn(() => ({ returning: jest.fn(() => Promise.resolve([{ idRole: 'role-1' }])) })) })),
    };
    service = new RolesService(db, {} as any, logs, {} as any);
    (service as any).__selectRows = selectRows;
  });
  it('lists roles in tenant and returns the database result', async () => {
    const expected = [{ idRole: 'r1', name: 'admin' }];
    const query = { where: jest.fn<() => Promise<typeof expected>>().mockResolvedValue(expected) };
    db.select.mockReturnValue({ from: jest.fn().mockReturnValue({ innerJoin: jest.fn().mockReturnThis(), where: query.where }) });
    await expect(service.findAllRolesInTenant('tenant-1', 'admin')).resolves.toEqual(expected);
  });
  it('checks ownership and creates a role with a success audit event', async () => {
    const ownershipQuery = { where: jest.fn<() => Promise<{ idTenant: string }[]>>().mockResolvedValue([{ idTenant: 'tenant-1' }]) };
    db.select.mockReturnValueOnce({ from: jest.fn().mockReturnValue(ownershipQuery) });
    const dto: any = { idTenant: 'tenant-1', name: 'admin', description: 'Admin' };
    await expect(service.createRole('app-1', dto, actor)).resolves.toMatchObject({ idRole: 'role-1', name: 'admin' });
    expect(db.insert).toHaveBeenCalled();
    expect(logs.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS', entityType: 'roles' }));
  });
  it('rejects creation if the application does not exist', async () => {
    db.select.mockReturnValueOnce({ from: jest.fn().mockReturnValue({ where: jest.fn<() => Promise<any[]>>().mockResolvedValue([]) }) });
    await expect(service.createRole('missing-app', { idTenant: 'tenant-1', name: 'x' } as any, actor)).rejects.toThrow(NotFoundException);
    expect(db.insert).not.toHaveBeenCalled();
  });
  it('rejects cross-tenant role creation', async () => {
    db.select.mockReturnValueOnce({ from: jest.fn().mockReturnValue({ where: jest.fn<() => Promise<{ idTenant: string }[]>>().mockResolvedValue([{ idTenant: 'other-tenant' }]) }) });
    await expect(service.createRole('app-1', { idTenant: 'tenant-1', name: 'x' } as any, actor)).rejects.toThrow(ForbiddenException);
  });
  it('maps duplicate role name to ConflictException and logs failure', async () => {
    db.select.mockReturnValueOnce({ from: jest.fn().mockReturnValue({ where: jest.fn<() => Promise<{ idTenant: string }[]>>().mockResolvedValue([{ idTenant: 'tenant-1' }]) }) });
    db.insert.mockReturnValueOnce({ values: () => ({ returning: () => Promise.reject({ code: '23505', message: 'duplicate' }) }) });
    await expect(service.createRole('app-1', { idTenant: 'tenant-1', name: 'admin' } as any, actor)).rejects.toThrow(ConflictException);
    expect(logs.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'FAILURE' }));
  });
  it('maps unexpected role creation errors to InternalServerErrorException', async () => {
    db.select.mockReturnValueOnce({ from: jest.fn().mockReturnValue({ where: jest.fn<() => Promise<{ idTenant: string }[]>>().mockResolvedValue([{ idTenant: 'tenant-1' }]) }) });
    db.insert.mockReturnValueOnce({ values: () => ({ returning: () => Promise.reject(new Error('unexpected')) }) });
    await expect(service.createRole('app-1', { idTenant: 'tenant-1', name: 'admin' } as any, actor)).rejects.toThrow(InternalServerErrorException);
  });
  it('returns role names for a user', async () => {
    const query = { where: jest.fn<() => Promise<{ name: string }[]>>().mockResolvedValue([{ name: 'admin' }, { name: 'reader' }]) };
    db.select.mockReturnValue({ from: jest.fn().mockReturnValue({ innerJoin: jest.fn().mockReturnThis(), where: query.where }) });
    await expect(service.getRolesForUser('user-1', 'client-1')).resolves.toEqual(['admin', 'reader']);
  });
  it('throws NotFoundException when deleting a missing role', async () => {
    db.delete.mockReturnValueOnce({ where: () => ({ returning: async () => [] }) });
    await expect(service.delete('missing-role', 'app-1')).rejects.toThrow(NotFoundException);
  });
});
