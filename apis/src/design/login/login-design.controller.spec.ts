import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { LoginDesignController } from './login-design.controller';
import type { LoginDesignService } from './login-design.service';

describe('LoginDesignController', () => {
  let service: jest.Mocked<LoginDesignService>;
  let controller: LoginDesignController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    service = {
      upsert: jest.fn(),
      findByTenant: jest.fn(),
    } as any;
    controller = new LoginDesignController(service);
  });

  describe('upsert', () => {
    it('creates or updates login design for a tenant', async () => {
      const dto = { colors: { primary: '#fff' }, fonts: { heading: 'Arial' }, borders: { radius: '8px' } } as any;
      const design = { idLoginDesign: 'ld-1', idTenant: 'tenant-1' };
      service.upsert.mockResolvedValue(design as any);

      const result = await controller.upsert('tenant-1', dto, actor);

      expect(service.upsert).toHaveBeenCalledWith('tenant-1', dto, actor);
      expect(result).toMatchObject(design);
    });
  });

  describe('findByTenant', () => {
    it('returns login design by tenant id', async () => {
      const design = { idLoginDesign: 'ld-1', idTenant: 'tenant-1' };
      service.findByTenant.mockResolvedValue(design as any);

      const result = await controller.findByTenant('tenant-1');

      expect(service.findByTenant).toHaveBeenCalledWith('tenant-1');
      expect(result).toMatchObject(design);
    });
  });
});
