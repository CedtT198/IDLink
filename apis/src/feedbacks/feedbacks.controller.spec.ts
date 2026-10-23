import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { FeedbacksController } from './feedbacks.controller';
import type { FeedbacksService } from './feedbacks.service';

describe('FeedbacksController', () => {
  let service: jest.Mocked<FeedbacksService>;
  let controller: FeedbacksController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    service = {
      create: jest.fn(),
    } as any;
    controller = new FeedbacksController(service);
  });

  it('throws when posting feedback for another developer', async () => {
    const dto = { idDeveloper: 'dev-2', rating: 5, comment: 'Great' } as any;
    await expect(controller.create(dto, actor)).rejects.toThrow('Cannot post feedback on behalf of another developer.');
  });

  it('creates feedback for the authenticated developer', async () => {
    const dto = { idDeveloper: 'dev-1', rating: 5, comment: 'Great' } as any;
    const feedback = { idFeedback: 'f1', idDeveloper: 'dev-1', rating: 5 };
    service.create.mockResolvedValue(feedback as any);

    const result = await controller.create(dto, actor);

    expect(service.create).toHaveBeenCalledWith(dto);
    expect(result).toMatchObject(feedback);
  });
});
