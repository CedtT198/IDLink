import { ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ApplicationsService } from './applications.service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('bcrypt', () => ({ compare: jest.fn() }));
describe('ApplicationsService security-sensitive validation', () => {
    let service: ApplicationsService; let db: any; let hydra: any; let logs: any; let tenantService: any;
    beforeEach(() => {
        db = {}; hydra = {}; logs = { record: jest.fn(() => Promise.resolve()) }; tenantService = { findTenantIdsByDeveloper: jest.fn() };
        service = new ApplicationsService(db, hydra, logs, tenantService);
        jest.clearAllMocks();
    });
    it('returns an application for a known client id', async () => {
        const app = { idApplication: 'app-1', clientId: 'client-1', name: 'Portal' };
        jest.spyOn(service, 'findByClientId').mockResolvedValue(app as any);
        await expect(service.validateApp('client-1')).resolves.toEqual(app);
    });
    it('rejects unknown client ids', async () => {
        jest.spyOn(service, 'findByClientId').mockRejectedValue(new NotFoundException('unknown client'));
        await expect(service.validateApp('missing')).rejects.toThrow(NotFoundException);
    });
    it('accepts valid client credentials and records success', async () => {
        const app = { idApplication: 'app-1', clientId: 'client-1', clientSecret: 'hashed-secret', name: 'Portal', idTenant: 'tenant-1' };
        jest.spyOn(service, 'findByClientId').mockResolvedValue(app as any);
        (bcrypt.compare as jest.MockedFunction<typeof bcrypt.compare>).mockResolvedValue(true);
        await expect(service.validateAppCredentials('client-1', 'plain-secret')).resolves.toEqual(app);
        expect(bcrypt.compare).toHaveBeenCalledWith('plain-secret', 'hashed-secret');
        expect(logs.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS', entityType: 'applications' }));
    });
    it('rejects invalid client secrets and records a security failure', async () => {
        const app = { idApplication: 'app-1', clientId: 'client-1', clientSecret: 'hashed-secret', name: 'Portal', idTenant: 'tenant-1' };
        jest.spyOn(service, 'findByClientId').mockResolvedValue(app as any);
        (bcrypt.compare as jest.MockedFunction<typeof bcrypt.compare>).mockResolvedValue(false);
        await expect(service.validateAppCredentials('client-1', 'wrong-secret')).rejects.toThrow(UnauthorizedException);
        expect(logs.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'FAILURE', type: 'SECURITY' }));
    });
    it('rejects applications that do not belong to the requested tenant', async () => {
        db.select = jest.fn(() => ({ from: () => ({ where: async () => [] }) }));
        await expect(service.assertBelongsToTenant('app-1', 'tenant-1')).rejects.toThrow(ForbiddenException);
    });
    it('accepts an application that belongs to the requested tenant', async () => {
        db.select = jest.fn(() => ({ from: () => ({ where: async () => [{ idApplication: 'app-1' }] }) }));
        await expect(service.assertBelongsToTenant('app-1', 'tenant-1')).resolves.toBeUndefined();
    });
    it('rejects a missing application when checking existence', async () => {
        db.select = jest.fn(() => ({ from: () => ({ where: async () => [] }) }));
        await expect(service.assertExistsAndActive('missing')).rejects.toThrow(NotFoundException);
    });
    it('fails closed when a non-developer tries to access a tenant-scoped application', async () => {
    db.select = jest.fn(() => ({
        from: () => ({
        where: async () => [
            { idApplication: 'app-1', idTenant: 'tenant-1' },
        ],
        }),
    }));

    await expect(
        service.findByIdForActor(
        'app-1',
        { type: 'user', id: 'u1' } as any,
        ),
    ).rejects.toThrow(ForbiddenException);

    expect(tenantService.findTenantIdsByDeveloper).not.toHaveBeenCalled();
    });
});
