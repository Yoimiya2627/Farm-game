import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { t } from '../src/data/strings';
import { newGameState } from '../src/state/initial';
import { getPlotMenuModel } from '../src/ui/popover';

const popoverSource = readFileSync(new URL('../src/ui/popover.ts', import.meta.url), 'utf8');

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

  it('offers a shop action when a tilled plot has no available seeds', () => {
    const fresh = newGameState(1);
    const noSeeds = {
      ...fresh,
      inventory: {},
      plots: fresh.plots.map((plot, index) => (index === 0 ? { status: 'tilled' as const } : plot)),
    };

    expect(getPlotMenuModel(noSeeds, 0).actions).toEqual([
      { kind: 'shop', label: t('plot.buySeeds'), plot: 0 },
    ]);
  });

  it('stops popover pointer events before they bubble into the farm scene', async () => {
    const popoverModule = await import('../src/ui/popover');
    const stopPopoverPropagation = (popoverModule as Record<string, unknown>).stopPopoverPropagation;

    expect(stopPopoverPropagation).toBeTypeOf('function');

    const event = { stopPropagation: vi.fn() };
    (stopPopoverPropagation as (event: Event) => void)(event as unknown as Event);

    expect(event.stopPropagation).toHaveBeenCalledOnce();
  });

  it('builds an input shield behind the popover so scene taps cannot leak through', async () => {
    const popoverModule = await import('../src/ui/popover');
    const createPopoverLayerElements = (popoverModule as Record<string, unknown>).createPopoverLayerElements;

    expect(createPopoverLayerElements).toBeTypeOf('function');

    const documentLike = {
      createElement: vi.fn(() => ({ className: '' })),
    };
    const layers = (createPopoverLayerElements as (documentRef: Pick<Document, 'createElement'>) => {
      shield: { className: string };
      popover: { className: string };
    })(documentLike as unknown as Pick<Document, 'createElement'>);

    expect(documentLike.createElement).toHaveBeenCalledTimes(2);
    expect(layers.shield.className).toBe('plot-popover-shield');
    expect(layers.popover.className).toBe('plot-popover');
  });

  it('does not use a global pointerdown close handler that can close newly opened scene menus', () => {
    expect(popoverSource).not.toContain("window.addEventListener('pointerdown'");
  });
});
