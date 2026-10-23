import { describe, expect, it } from '@jest/globals';
import { AppController } from './app.controller';

describe('AppController', () => {
  it('returns the API health payload', () => {
    const controller = new AppController();

    expect(controller.getRoot()).toEqual({
      message: 'IDLink API is running',
    });
  });
});