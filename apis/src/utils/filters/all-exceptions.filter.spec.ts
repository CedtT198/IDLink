import { ArgumentsHost, BadRequestException, ForbiddenException, HttpException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AllExceptionsFilter } from './all-exceptions.filter';

function makeHttpContext(overrides: { headersSent?: boolean } = {}) {
  const res: any = { headersSent: overrides.headersSent ?? false };
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  const req = { method: 'POST', path: '/auth/login', url: '/auth/login?next=%2Fhome' };
  const host = {
    switchToHttp: () => ({ getResponse: () => res, getRequest: () => req }),
  } as unknown as ArgumentsHost;
  return { host, res, req };
}

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let errorSpy: ReturnType<typeof jest.spyOn>;

  beforeEach(() => {
    filter = new AllExceptionsFilter();
    errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does nothing when the response has already been sent', () => {
    const { host, res } = makeHttpContext({ headersSent: true });

    filter.catch(new Error('late failure'), host);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  
  describe('HttpException', () => {
    it('forwards the status and the body of an object response as-is', () => {
      const { host, res } = makeHttpContext();
      const body = { statusCode: 400, message: ['email must be an email'], error: 'Bad Request' };

      filter.catch(new BadRequestException(body), host);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(body);
    });

    it('wraps a string response in a { statusCode, message } payload', () => {
      const { host, res } = makeHttpContext();

      filter.catch(new HttpException('Too many attempts', 429), host);

      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith({ statusCode: 429, message: 'Too many attempts' });
    });

    it('keeps the historical 404 format with the requested url', () => {
      const { host, res } = makeHttpContext();

      filter.catch(new NotFoundException('User not found'), host);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        statusCode: 404,
        message: 'User not found',
        path: '/auth/login?next=%2Fhome',
      });
    });

    it('does not log 4xx errors', () => {
      const { host } = makeHttpContext();

      filter.catch(new ForbiddenException(), host);

      expect(errorSpy).not.toHaveBeenCalled();
    });

    it('logs 5xx HttpExceptions with method, path, status and stack', () => {
      const { host, res } = makeHttpContext();
      const exception = new InternalServerErrorException('db down');

      filter.catch(exception, host);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('POST /auth/login -> 500'), exception.stack);
    });
  });
  