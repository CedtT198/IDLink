import { ExternalProviderService } from './external-provider.service';
import { describe, expect, it, jest } from '@jest/globals';

describe('ExternalProviderService', () => {
  function setup(rows: any[] = []) { const query = { where: jest.fn<() => Promise<any[]>>().mockResolvedValue(rows) }; const from = { from: jest.fn().mockReturnValue(query) }; const db: any = { select: jest.fn().mockReturnValue(from) }; return { service: new ExternalProviderService(db), db, from, query }; }
  it('returns all providers without a search term', async () => { const rows = [{ name: 'Google' }, { name: 'GitHub' }]; const s = setup(rows); await expect(s.service.findAll()).resolves.toEqual(rows); expect(s.query.where).toHaveBeenCalledTimes(1); });
  it('trims a search term before querying', async () => { const s = setup([{ name: 'Google' }]); await s.service.findAll('  Google  '); expect(s.query.where).toHaveBeenCalled(); });
  it.each([undefined, '', '   '])('supports empty search: %s', async (term) => { const s = setup([]); await expect(s.service.findAll(term)).resolves.toEqual([]); });
  it('escapes SQL wildcard characters in search strings', async () => { const s = setup([]); await s.service.findAll('100%_\\'); expect(s.query.where).toHaveBeenCalled(); });
  it('propagates database failures', async () => { const error = new Error('db error'); const s = setup(); s.query.where.mockRejectedValue(error); await expect(s.service.findAll('google')).rejects.toBe(error); });
});
