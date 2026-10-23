import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { OTPConfigController } from './otp-config.controller';
import type { OTPConfigService } from './otp-config.service';
import type { ApplicationsService } from '../applications/applications.service';

describe('OTPConfigController', () => {
  let otpConfigService: jest.Mocked<OTPConfigService>;
  let appService: jest.Mocked<ApplicationsService>;
  let controller: OTPConfigController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    otpConfigService = {
      create: jest.fn(),
      findByApplicationId: jest.fn(),
    } as any;
    appService = {
      assertOwnedByActor: jest.fn(),
    } as any;
    controller = new OTPConfigController(otpConfigService, appService);
  });

  describe('create', () => {
    it('asserts ownership and creates OTP config', async () => {
      appService.assertOwnedByActor.mockResolvedValue('tenant-1' as any);
      const otpConfig = { id: 'otp-1', idApplication: 'app-1', duration: 300 };
      otpConfigService.create.mockResolvedValue(otpConfig as any);

      const result = await controller.create('app-1', 300, actor);

      expect(appService.assertOwnedByActor).toHaveBeenCalledWith('app-1', actor);
      expect(otpConfigService.create).toHaveBeenCalledWith({ idApplication: 'app-1', duration: 300 });
      expect(result).toEqual(otpConfig);
    });
  });

  describe('findByIdApp', () => {
    it('asserts ownership and returns OTP config', async () => {
      appService.assertOwnedByActor.mockResolvedValue('tenant-1' as any);
      const otpConfig = { id: 'otp-1', idApplication: 'app-1', duration: 300 };
      otpConfigService.findByApplicationId.mockResolvedValue(otpConfig as any);

      const result = await controller.findByIdApp('app-1', actor);

      expect(appService.assertOwnedByActor).toHaveBeenCalledWith('app-1', actor);
      expect(otpConfigService.findByApplicationId).toHaveBeenCalledWith('app-1');
      expect(result).toEqual(otpConfig);
    });
  });
});
