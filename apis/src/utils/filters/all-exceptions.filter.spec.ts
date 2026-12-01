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
  
  describe('errors raised by Express / body-parser', () => {
    it('exposes the message of an exposed 4xx error (e.g. 413 payload too large)', () => {
      const { host, res } = makeHttpContext();

      filter.catch({ status: 413, expose: true, message: 'request entity too large' }, host);

      expect(res.status).toHaveBeenCalledWith(413);
      expect(res.json).toHaveBeenCalledWith({ statusCode: 413, message: 'request entity too large' });
    });

    it('hides the message of a non-exposed 4xx error behind "Bad request"', () => {
      const { host, res } = makeHttpContext();

      filter.catch({ status: 400, expose: false, message: 'Unexpected token } in JSON at position 12' }, host);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ statusCode: 400, message: 'Bad request' });
    });

    it('hides the message when the expose flag is missing', () => {
      const { host, res } = makeHttpContext();

      filter.catch({ status: 400, message: 'internal detail' }, host);

      expect(res.json).toHaveBeenCalledWith({ statusCode: 400, message: 'Bad request' });
    });

    it('also understands the `statusCode` property', () => {
      const { host, res } = makeHttpContext();

      filter.catch({ statusCode: 400, expose: true, message: 'Malformed JSON' }, host);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ statusCode: 400, message: 'Malformed JSON' });
    });

    it.each([200, 302, 399, 500, 503])('does not trust a non-4xx status (%i): answers a generic 500', (status) => {
      const { host, res } = makeHttpContext();

      filter.catch({ status, expose: true, message: 'leaky detail' }, host);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ statusCode: 500, message: 'Internal server error' });
    });

    it('ignores a status that is not a number', () => {
      const { host, res } = makeHttpContext();

      filter.catch({ status: '404', message: 'x' }, host);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('unexpected errors', () => {
    it('answers a generic 500 without leaking the internal message or stack', () => {
      const { host, res } = makeHttpContext();

      filter.catch(new Error('select * from users where password = $1 failed'), host);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ statusCode: 500, message: 'Internal server error' });
      expect(JSON.stringify(res.json.mock.calls)).not.toContain('select');
      expect(JSON.stringify(res.json.mock.calls)).not.toContain('stack');
    });

    it('logs the real message and stack server-side only', () => {
      const { host } = makeHttpContext();
      const error = new Error('connection to hydra refused');

      filter.catch(error, host);

      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('POST /auth/login -> 500: connection to hydra refused'), error.stack);
    });

    it('handles a thrown string', () => {
      const { host, res } = makeHttpContext();

      filter.catch('boom', host);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('boom'), undefined);
    });

    it.each([null, undefined, 0, false])('handles a thrown %p without crashing', (thrown) => {
      const { host, res } = makeHttpContext();

      expect(() => filter.catch(thrown, host)).not.toThrow();
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ statusCode: 500, message: 'Internal server error' });
    });
  });
});
