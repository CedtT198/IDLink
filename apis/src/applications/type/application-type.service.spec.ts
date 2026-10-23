import { ApplicationTypeService } from './application-type.service';
import { describe, expect, it, jest } from '@jest/globals';

describe('ApplicationTypeService', () => {
  const rows = [{ idApplicationType: 'web', name: 'Web', description: 'Web application', img: 'web.svg' }];
  it('returns all application types from the database', async () => {
    const query = { from: jest.fn<() => Promise<typeof rows>>().mockResolvedValue(rows) };
    const db: any = { select: jest.fn().mockReturnValue(query) };
    await expect(new ApplicationTypeService(db).findAll()).resolves.toEqual(rows);
    expect(db.select).toHaveBeenCalledTimes(1);
    expect(query.from).toHaveBeenCalled();
  });
  it('returns an empty array when no types exist', async () => {
    const db: any = { select: () => ({ from: async () => [] }) };
    await expect(new ApplicationTypeService(db).findAll()).resolves.toEqual([]);
  });
  it('propagates database errors', async () => {
    const error = new Error('database unavailable');
    const db: any = { select: () => ({ from: () => Promise.reject(error) }) };
    await expect(new ApplicationTypeService(db).findAll()).rejects.toBe(error);
  });
});
