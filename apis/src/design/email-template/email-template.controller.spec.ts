import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { EmailTemplateController } from './email-template.controller';
import type { EmailTemplateService } from './email-template.service';

describe('EmailTemplateController', () => {
  let service: jest.Mocked<EmailTemplateService>;
  let controller: EmailTemplateController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    service = {
      upsert: jest.fn(),
      findByTenant: jest.fn(),
    } as any;
    controller = new EmailTemplateController(service);
  });

  describe('upsert', () => {
    it('creates or updates email template for a tenant', async () => {
      const dto = { content: '<p>Hello</p>', colors: { primary: '#000' }, style: 'modern' } as any;
      const template = { idEmailTemplate: 'et-1', idTenant: 'tenant-1' };
      service.upsert.mockResolvedValue(template as any);

      const result = await controller.upsert('tenant-1', dto, actor);

      expect(service.upsert).toHaveBeenCalledWith('tenant-1', dto, actor);
      expect(result).toMatchObject(template);
    });
  });

  describe('findByTenant', () => {
    it('returns email template by tenant id', async () => {
      const template = { idEmailTemplate: 'et-1', idTenant: 'tenant-1' };
      service.findByTenant.mockResolvedValue(template as any);

      const result = await controller.findByTenant('tenant-1');

      expect(service.findByTenant).toHaveBeenCalledWith('tenant-1');
      expect(result).toMatchObject(template);
    });
  });
});
