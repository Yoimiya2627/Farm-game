import { describe, expect, it } from 'vitest';
import { cropItemOf, seedOf } from '../src/data/items';
import { newGameState } from '../src/state/initial';
import type { GameState } from '../src/state/types';
import { selectCurrentObjective } from '../src/systems/guidance';

function withPlots(state: GameState, plots: GameState['plots']): GameState {
  return { ...state, plots };
}

function withWelcomeSeen(state: GameState): GameState {
  return {
    ...state,
    guidance: {
      ...state.guidance,
      welcomeSeen: true,
    },
  };
}

function withSeenMoment(
  state: GameState,
  momentId: NonNullable<ReturnType<typeof selectCurrentObjective>['momentId']>,
): GameState {
  return {
    ...state,
    guidance: {
      ...state.guidance,
      seenMoments: {
        ...state.guidance.seenMoments,
        [momentId]: true,
      },
    },
  };
}

describe('guidance objective selection', () => {
  it('selects welcome before any other objective when the welcome has not been seen', () => {
    const state = {
      ...newGameState(1),
      plots: newGameState(1).plots.map((plot, index) =>
        index === 0 ? { status: 'mature' as const, cropId: 'radish' as const, growthDays: 2 } : plot,
      ),
      inventory: { crop_radish: 1 },
    };

    expect(selectCurrentObjective(state).id).toBe('welcome');
  });

  it('selects day-one tilling after welcome is seen', () => {
    const objective = selectCurrentObjective(withWelcomeSeen(newGameState(1)));

    expect(objective).toMatchObject({
      id: 'day1Till',
      progress: { current: 0, target: 2 },
      cta: { type: 'focusPlot', plotIndices: [0, 1] },
    });
  });

  it('moves from tilling to planting after two plots are tilled', () => {
    let state = withWelcomeSeen(newGameState(1));
    state = withPlots(
      state,
      state.plots.map((plot, index) =>
        index === 0 || index === 1 ? { status: 'tilled' as const } : plot,
      ),
    );

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'day1Plant',
      progress: { current: 0, target: 2 },
      cta: { type: 'focusPlot', plotIndices: [0, 1] },
    });
  });

  it('moves from planting to watering after two plots are planted', () => {
    let state = withWelcomeSeen(newGameState(1));
    state = withPlots(
      state,
      state.plots.map((plot, index) =>
        index === 0 || index === 1
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 0, wateredToday: false }
          : plot,
      ),
    );

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'day1Water',
      progress: { current: 0, target: 2 },
      cta: { type: 'focusPlot', plotIndices: [0, 1] },
    });
  });

  it('moves from watering to sleeping after day-one planted plots are watered', () => {
    let state = withWelcomeSeen(newGameState(1));
    state = withPlots(
      state,
      state.plots.map((plot, index) =>
        index === 0 || index === 1
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 0, wateredToday: true }
          : plot,
      ),
    );

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'day1Sleep',
      cta: { type: 'openHouse' },
    });
  });

  it('selects day-two watered growth guidance before continuing watering', () => {
    let state = withWelcomeSeen(newGameState(1));
    state = {
      ...state,
      day: 2,
      plots: state.plots.map((plot, index) =>
        index === 0
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 1, wateredToday: false }
          : plot,
      ),
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'day2GrowthWatered',
      momentId: 'day2.wateredGrowth',
      cta: { type: 'focusPlot', plotIndices: [0] },
    });
  });

  it('continues guiding day-two watering after the growth moment has been seen', () => {
    let state = withWelcomeSeen(newGameState(1));
    state = {
      ...state,
      day: 2,
      guidance: {
        welcomeSeen: true,
        seenMoments: { 'day2.wateredGrowth': true },
      },
      plots: state.plots.map((plot, index) =>
        index === 0
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 1, wateredToday: false }
          : plot,
      ),
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'day2GrowthWatered',
      cta: { type: 'focusPlot', plotIndices: [0] },
    });
    expect(selectCurrentObjective(state).momentId).toBeUndefined();
  });

  it('selects day-two unwatered guidance when crops did not grow', () => {
    let state = withWelcomeSeen(newGameState(1));
    state = {
      ...state,
      day: 2,
      plots: state.plots.map((plot, index) =>
        index === 0
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 0, wateredToday: false }
          : plot,
      ),
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'day2GrowthUnwatered',
      momentId: 'day2.unwateredNoGrowth',
      cta: { type: 'focusPlot', plotIndices: [0] },
    });
  });

  it('prioritizes mature crops over fishing', () => {
    let state = withWelcomeSeen(newGameState(1));
    state = {
      ...state,
      day: 3,
      plots: state.plots.map((plot, index) =>
        index === 0 ? { status: 'mature' as const, cropId: 'radish' as const, growthDays: 2 } : plot,
      ),
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'harvestReady',
      cta: { type: 'focusPlot', plotIndices: [0] },
    });
  });

  it('guides selling when inventory contains sellable items', () => {
    const state = {
      ...withWelcomeSeen(newGameState(1)),
      day: 3,
      inventory: { [cropItemOf('radish')]: 1 },
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'sellReady',
      cta: { type: 'openShopSell' },
    });
  });

  it('guides fishing when there is no urgent farm work and enough energy', () => {
    const state = {
      ...withWelcomeSeen(newGameState(1)),
      day: 3,
      plots: newGameState(1).plots.map((plot, index) =>
        index === 0
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 1, wateredToday: true }
          : plot,
      ),
      inventory: {},
      energy: 50,
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'goFishing',
      cta: { type: 'openFishing' },
    });
  });

  it('guides planting after day one when a tilled plot and seeds are available', () => {
    const state = {
      ...withWelcomeSeen(newGameState(1)),
      day: 3,
      plots: newGameState(1).plots.map((plot, index) =>
        index === 0 ? { status: 'tilled' as const } : plot,
      ),
      inventory: { [seedOf('radish')]: 1 },
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'plantSeeds',
      cta: { type: 'focusPlot', plotIndices: [0] },
    });
  });

  it('guides watering after day one when planted crops still need water', () => {
    const state = {
      ...withWelcomeSeen(newGameState(1)),
      day: 3,
      plots: newGameState(1).plots.map((plot, index) =>
        index === 0
          ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 1, wateredToday: false }
          : plot,
      ),
      inventory: {},
      energy: 50,
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'waterCrops',
      cta: { type: 'focusPlot', plotIndices: [0] },
    });
  });

  it('guides buying seeds when there are tilled plots and no seeds', () => {
    const state = {
      ...withWelcomeSeen(newGameState(1)),
      day: 3,
      plots: newGameState(1).plots.map((plot, index) =>
        index === 0 ? { status: 'tilled' as const } : plot,
      ),
      inventory: { [seedOf('radish')]: 0 },
    };

    expect(selectCurrentObjective(state)).toMatchObject({
      id: 'buySeeds',
      cta: { type: 'openShopBuy' },
    });
  });

  it('omits one-time moment ids after harvest, sell, buy, and fish moments are seen', () => {
    const cases: Array<{
      state: GameState;
      id: ReturnType<typeof selectCurrentObjective>['id'];
      momentId: NonNullable<ReturnType<typeof selectCurrentObjective>['momentId']>;
    }> = [
      {
        state: {
          ...withWelcomeSeen(newGameState(1)),
          day: 3,
          plots: newGameState(1).plots.map((plot, index) =>
            index === 0 ? { status: 'mature' as const, cropId: 'radish' as const, growthDays: 2 } : plot,
          ),
        },
        id: 'harvestReady',
        momentId: 'firstHarvestReady',
      },
      {
        state: {
          ...withWelcomeSeen(newGameState(1)),
          day: 3,
          inventory: { [cropItemOf('radish')]: 1 },
        },
        id: 'sellReady',
        momentId: 'firstSaleReady',
      },
      {
        state: {
          ...withWelcomeSeen(newGameState(1)),
          day: 3,
          plots: newGameState(1).plots.map((plot, index) =>
            index === 0 ? { status: 'tilled' as const } : plot,
          ),
          inventory: { [seedOf('radish')]: 0 },
        },
        id: 'buySeeds',
        momentId: 'firstNoSeedsBuySeeds',
      },
      {
        state: {
          ...withWelcomeSeen(newGameState(1)),
          day: 3,
          plots: newGameState(1).plots.map((plot, index) =>
            index === 0
              ? { status: 'planted' as const, cropId: 'radish' as const, growthDays: 1, wateredToday: true }
              : plot,
          ),
          inventory: {},
          energy: 50,
        },
        id: 'goFishing',
        momentId: 'firstFishingSuggestion',
      },
    ];

    for (const { state, id, momentId } of cases) {
      expect(selectCurrentObjective(state)).toMatchObject({ id, momentId });
      const repeated = selectCurrentObjective(withSeenMoment(state, momentId));
      expect(repeated.id).toBe(id);
      expect(repeated.momentId).toBeUndefined();
    }
  });
});
