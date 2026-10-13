import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { SubscriptionController } from './subscription.controller';
import type { SubscriptionService } from './subscription.service';
import { UnauthorizedException } from '@nestjs/common';

describe('SubscriptionController', () => {
  let service: jest.Mocked<SubscriptionService>;
  let controller: SubscriptionController;

  beforeEach(() => {
    service = {
      getCatalog: jest.fn(),
      getCurrentPlan: jest.fn(),
    } as any;
    controller = new SubscriptionController(service);
  });

  describe('getCatalog', () => {
    it('returns the subscription catalog', async () => {
      const catalog = {
        plans: [{ id: 'free', name: 'Free', price: 0 }],
        sections: [],
      };
      service.getCatalog.mockResolvedValue(catalog as any);

      const result = await controller.getCatalog();

      expect(service.getCatalog).toHaveBeenCalled();
      expect(result).toEqual(catalog);
    });
  });

  describe('getCurrent', () => {
    it('throws UnauthorizedException for non-developer actor', async () => {
      const userActor = { type: 'user', id: 'user-1', roles: [] } as any;
      try {
        await controller.getCurrent(userActor);
        fail('Expected UnauthorizedException to be thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(UnauthorizedException);
      }
    });

    it('returns current subscription for developer', async () => {
      const devActor = { type: 'developer', id: 'dev-1', roles: [] } as any;
      service.getCurrentPlan.mockResolvedValue({ plan: 'pro' } as any);

      const result = await controller.getCurrent(devActor);

      expect(service.getCurrentPlan).toHaveBeenCalledWith('dev-1');
      expect(result).toEqual({ plan: 'pro' });
    });
  });
});
