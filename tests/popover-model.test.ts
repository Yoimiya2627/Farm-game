import { describe, expect, it } from 'vitest';
import { newGameState } from '../src/state/initial';
import { getPlotMenuModel } from '../src/ui/popover';

describe('plot popover model', () => {
  it('offers only valid actions for common plot states', () => {
    const fresh = newGameState(1);
    expect(getPlotMenuModel(fresh, 0).actions.map((action) => action.kind)).toEqual(['till']);
    expect(getPlotMenuModel(fresh, 8).actions).toEqual([
      { kind: 'unlock', label: '解锁 ¥150', plot: 8, price: 150 },
    ]);

    const tilled = {
      ...fresh,
      plots: fresh.plots.map((plot, index) => (index === 0 ? { status: 'tilled' as const } : plot)),
    };
    expect(getPlotMenuModel(tilled, 0).actions[0]).toMatchObject({
      kind: 'plant',
      cropId: 'radish',
      owned: 4,
    });

    const planted = {
      ...fresh,
      plots: fresh.plots.map((plot, index) =>
        index === 0
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 0, wateredToday: false }
          : plot,
      ),
    };
    expect(getPlotMenuModel(planted, 0).actions.map((action) => action.kind)).toEqual(['water']);

    const watered = {
      ...planted,
      plots: planted.plots.map((plot, index) =>
        index === 0 && plot.status === 'planted' ? { ...plot, wateredToday: true } : plot,
      ),
    };
    expect(getPlotMenuModel(watered, 0)).toMatchObject({
      statusLine: '今天已浇水，睡觉后生长',
      actions: [],
    });

    const mature = {
      ...fresh,
      plots: fresh.plots.map((plot, index) =>
        index === 0
          ? { status: 'mature' as const, cropId: 'radish' as const, growthDays: 2, wateredToday: false }
          : plot,
      ),
    };
    expect(getPlotMenuModel(mature, 0).actions.map((action) => action.kind)).toEqual(['harvest']);
  });
});
