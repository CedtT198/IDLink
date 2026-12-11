import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SubscriptionService } from './subscription.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'orderBy', 'innerJoin', 'limit'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));


describe('SubscriptionService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  let db: any;
  let service: SubscriptionService;

  beforeEach(() => {
    db = { select: jest.fn() };
    service = new SubscriptionService(db);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });


  describe('getCatalog', () => {
    const plans = [
      { idPlan: 'p-free', code: 'free', name: 'Free', priceCents: 0, audience: 'Hobby projects', rank: 1, isActive: true },
      { idPlan: 'p-pro', code: 'pro', name: 'Pro', priceCents: 1999, audience: 'Small teams', rank: 2, isActive: true },
    ];
    const includes = [
      { idPlan: 'p-free', label: '1 application', position: 1 },
      { idPlan: 'p-pro', label: '10 applications', position: 1 },
      { idPlan: 'p-pro', label: 'Priority support', position: 2 },
      { idPlan: 'p-retired', label: 'Included by an inactive plan', position: 1 },
    ];
    const sections = [
      { idFeatureSection: 's-limits', title: 'Limits', position: 1 },
      { idFeatureSection: 's-support', title: 'Support', position: 2 },
      { idFeatureSection: 's-empty', title: 'Coming soon', position: 3 },
    ];
    const features = [
      { idFeature: 'f-apps', idFeatureSection: 's-limits', label: 'Applications', position: 1 },
      { idFeature: 'f-sso', idFeatureSection: 's-limits', label: 'SSO', position: 2 },
      { idFeature: 'f-mail', idFeatureSection: 's-support', label: 'Email support', position: 1 },
    ];
    const planFeatures = [
      { idPlan: 'p-free', idFeature: 'f-apps', value: '1' },
      { idPlan: 'p-pro', idFeature: 'f-apps', value: '10' },
      { idPlan: 'p-free', idFeature: 'f-sso', value: false },
      { idPlan: 'p-pro', idFeature: 'f-sso', value: true },
      { idPlan: 'p-retired', idFeature: 'f-apps', value: '999' },
    ];

    /** getCatalog fires five selects, in this order: plans, includes, sections, features, plan features. */
    const givenCatalog = (rows: { plans?: any[]; includes?: any[]; sections?: any[]; features?: any[]; planFeatures?: any[] } = {}) => {
      const queries = {
        plans: resolving(rows.plans ?? plans),
        includes: resolving(rows.includes ?? includes),
        sections: resolving(rows.sections ?? sections),
        features: resolving(rows.features ?? features),
        planFeatures: resolving(rows.planFeatures ?? planFeatures),
      };
      db.select
        .mockReturnValueOnce(queries.plans)
        .mockReturnValueOnce(queries.includes)
        .mockReturnValueOnce(queries.sections)
        .mockReturnValueOnce(queries.features)
        .mockReturnValueOnce(queries.planFeatures);
      return queries;
    };


    it('builds the plan cards: code as id, price in currency units, and the includes of each plan', async () => {
      givenCatalog();

      const { plans: cards } = await service.getCatalog();

      expect(cards).toEqual([
        { id: 'free', name: 'Free', price: 0, audience: 'Hobby projects', includes: ['1 application'] },
        { id: 'pro', name: 'Pro', price: 19.99, audience: 'Small teams', includes: ['10 applications', 'Priority support'] },
      ]);
    });

    it('gives a plan without any include an empty list', async () => {
      givenCatalog({ includes: [] });

      const { plans: cards } = await service.getCatalog();

      expect(cards.map((card) => card.includes)).toEqual([[], []]);
    });


    it('builds the comparison table: one row per feature with the value of each plan, booleans and strings preserved', async () => {
      givenCatalog();

      const { sections: table } = await service.getCatalog();

      expect(table).toEqual([
        {
          title: 'Limits',
          rows: [
            { label: 'Applications', values: { free: '1', pro: '10' } },
            { label: 'SSO', values: { free: false, pro: true } },
          ],
        },
        { title: 'Support', rows: [{ label: 'Email support', values: {} }] },
        { title: 'Coming soon', rows: [] },
      ]);
    });

    it('ignores the values of plans that are not in the catalogue (inactive plans)', async () => {
      givenCatalog();

      const { sections: table } = await service.getCatalog();

      const applications = table[0].rows[0];
      expect(applications.values).not.toHaveProperty('retired');
      expect(JSON.stringify(table)).not.toContain('999');
    });


    it('drops features that belong to no known section', async () => {
      givenCatalog({ features: [...features, { idFeature: 'f-orphan', idFeatureSection: 's-deleted', label: 'Orphan', position: 9 }] });

      const { sections: table } = await service.getCatalog();

      expect(JSON.stringify(table)).not.toContain('Orphan');
    });

    it('returns an empty catalogue when nothing is configured', async () => {
      givenCatalog({ plans: [], includes: [], sections: [], features: [], planFeatures: [] });

      await expect(service.getCatalog()).resolves.toEqual({ plans: [], sections: [] });
    });

    it('only asks for active plans', async () => {
      const queries = givenCatalog();

      await service.getCatalog();

      expect(render(queries.plans.where.mock.calls[0][0]).params).toEqual([true]);
    });

    it('asks the database for rank and position ordering (the display order comes from the queries)', async () => {
      const queries = givenCatalog();

      await service.getCatalog();

      expect(render(queries.plans.orderBy.mock.calls[0][0]).sql).toMatch(/"rank" asc/);
      expect(render(queries.includes.orderBy.mock.calls[0][0]).sql).toMatch(/"position" asc/);
      expect(render(queries.sections.orderBy.mock.calls[0][0]).sql).toMatch(/"position" asc/);
      expect(render(queries.features.orderBy.mock.calls[0][0]).sql).toMatch(/"position" asc/);
    });

    it('fails as a whole when one of the queries fails', async () => {
      const failure = new Error('connection lost');
      db.select
        .mockReturnValueOnce(resolving(plans))
        .mockReturnValueOnce(resolving(includes))
        .mockReturnValueOnce(rejecting(failure))
        .mockReturnValueOnce(resolving(features))
        .mockReturnValueOnce(resolving(planFeatures));

      await expect(service.getCatalog()).rejects.toBe(failure);
    });
  });


  describe('getCurrentPlan', () => {
    const NOW = 1_800_000_000_000;
    const subscription = (overrides: Record<string, unknown> = {}) => ({
      code: 'pro',
      status: 'active',
      currentPeriodEnd: null,
      ...overrides,
    });
    const givenSubscription = (row?: unknown) => {
      const selectQuery = resolving(row ? [row] : []);
      db.select.mockReturnValueOnce(selectQuery);
      return selectQuery;
    };

    beforeEach(() => {
      jest.spyOn(Date, 'now').mockReturnValue(NOW);
    });

    it("looks up the developer's own subscription joined to its plan, and nobody else's", async () => {
      const selectQuery = givenSubscription(subscription());

      await service.getCurrentPlan('dev-1');

      expect(selectQuery.innerJoin).toHaveBeenCalledTimes(1);
      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev-1']);
      expect(selectQuery.limit).toHaveBeenCalledWith(1);
    });


    it("falls back to the 'free' plan when the developer has no subscription", async () => {
      givenSubscription(undefined);

      await expect(service.getCurrentPlan('dev-1')).resolves.toEqual({ plan: 'free' });
    });

    it.each([
      ['an active subscription without end date', subscription()],
      ['an active subscription with a future end date', subscription({ currentPeriodEnd: new Date(NOW + 60_000) })],
      ['a past_due subscription', subscription({ status: 'past_due' })],
      ['a canceled subscription whose paid period is still running', subscription({ status: 'canceled', currentPeriodEnd: new Date(NOW + 1) })],
    ])('keeps the paid plan for %s', async (_label, row) => {
      givenSubscription(row);

      await expect(service.getCurrentPlan('dev-1')).resolves.toEqual({ plan: 'pro' });
    });

    it.each([
      ['a canceled subscription with no end date', subscription({ status: 'canceled', currentPeriodEnd: null })],
      ['a canceled subscription whose period ended in the past', subscription({ status: 'canceled', currentPeriodEnd: new Date(NOW - 60_000) })],
      ['a canceled subscription whose period ends exactly now', subscription({ status: 'canceled', currentPeriodEnd: new Date(NOW) })],
    ])("falls back to 'free' for %s", async (_label, row) => {
      givenSubscription(row);

      await expect(service.getCurrentPlan('dev-1')).resolves.toEqual({ plan: 'free' });
    });


    it('returns the code of whatever plan the subscription points to', async () => {
      givenSubscription(subscription({ code: 'business' }));

      await expect(service.getCurrentPlan('dev-1')).resolves.toEqual({ plan: 'business' });
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.getCurrentPlan('dev-1')).rejects.toBe(failure);
    });

    // Only `canceled` subscriptions are ever treated as expired. An `active` or `past_due` one whose
    // currentPeriodEnd is in the past (or with cancelAtPeriodEnd set) keeps its paid plan until
    // something else flips its status.
    it.todo("falls back to 'free' when an active or past_due subscription is past its currentPeriodEnd");
  });
});
