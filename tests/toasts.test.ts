import { describe, expect, it } from 'vitest';

describe('toast messages', () => {
  it('describes buy and sell coin changes', async () => {
    const toastModule = await import('../src/ui/toasts');
    const getEconomyToastMessage = (toastModule as Record<string, unknown>).getEconomyToastMessage;

    expect(getEconomyToastMessage).toBeTypeOf('function');
    expect(
      (getEconomyToastMessage as (event: unknown) => string)({
        type: 'BOUGHT',
        cropId: 'radish',
        qty: 2,
        coins: 20,
      }),
    ).toContain('-¥20');
    expect(
      (getEconomyToastMessage as (event: unknown) => string)({
        type: 'SOLD',
        itemId: 'crop_radish',
        qty: 3,
        coins: 66,
      }),
    ).toContain('+¥66');
  });
});
