import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { ExternalProviderController } from './external-provider.controller';
import type { ExternalProviderService } from './external-provider.service';

describe('ExternalProviderController', () => {
  let service: jest.Mocked<ExternalProviderService>;
  let controller: ExternalProviderController;

  beforeEach(() => {
    service = {
      findAll: jest.fn(),
    } as any;
    controller = new ExternalProviderController(service);
  });

  it('returns all providers when no search term', async () => {
    const providers = [
      { idExternalProviders: 'p1', name: 'Google' },
      { idExternalProviders: 'p2', name: 'Facebook' },
    ];
    service.findAll.mockResolvedValue(providers as any);

    const result = await controller.findAll(undefined);

    expect(service.findAll).toHaveBeenCalledWith(undefined);
    expect(result).toEqual(providers);
  });

  it('passes search term to service', async () => {
    service.findAll.mockResolvedValue([] as any);

    await controller.findAll('goog');

    expect(service.findAll).toHaveBeenCalledWith('goog');
  });

  it('slices search term to 100 characters', async () => {
    service.findAll.mockResolvedValue([] as any);
    const longSearch = 'a'.repeat(150);

    await controller.findAll(longSearch);

    expect(service.findAll).toHaveBeenCalledWith('a'.repeat(100));
  });
});
