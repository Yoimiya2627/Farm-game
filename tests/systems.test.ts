import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/core/rng';
import type { Action } from '../src/systems/rootReducer';
import { rootReducer } from '../src/systems/rootReducer';
import { tasksReducer } from '../src/systems/tasksEngine';
import { newGameState } from '../src/state/initial';
import type { GameEvent, GameState } from '../src/state/types';

function apply(
  state: GameState,
  action: Action,
  rng: () => number = mulberry32(1),
): { state: GameState; events: GameEvent[] } {
  const result = rootReducer(state, action, rng);
  if ('error' in result) {
    throw new Error(result.error);
  }
  const taskResult = tasksReducer(result.state, result.events);
  return {
    state: taskResult.state,
    events: [...result.events, ...taskResult.events],
  };
}

describe('pure systems', () => {
  it('anti-softlock simulation completes the taught loop with enough coins', () => {
    let state = newGameState(1);

    for (let plot = 0; plot < 4; plot += 1) {
      state = apply(state, { type: 'TILL', plot }).state;
      state = apply(state, { type: 'PLANT', plot, cropId: 'radish' }).state;
      state = apply(state, { type: 'WATER', plot }).state;
    }

    state = apply(state, { type: 'SLEEP' }).state;

    for (let plot = 0; plot < 4; plot += 1) {
      state = apply(state, { type: 'WATER', plot }).state;
    }

    state = apply(state, { type: 'SLEEP' }).state;

    for (let plot = 0; plot < 4; plot += 1) {
      state = apply(state, { type: 'HARVEST', plot }).state;
    }

    state = apply(state, { type: 'SELL_ITEM', itemId: 'crop_radish', qty: 4 }).state;

    expect(state.coins).toBeGreaterThanOrEqual(160);
  });

  it("unwatered crop doesn't grow overnight", () => {
    let state = newGameState(1);
    state = apply(state, { type: 'TILL', plot: 0 }).state;
    state = apply(state, { type: 'PLANT', plot: 0, cropId: 'radish' }).state;

    state = apply(state, { type: 'SLEEP' }).state;

    expect(state.plots[0]).toMatchObject({
      status: 'planted',
      cropId: 'radish',
      growthDays: 0,
      wateredToday: false,
    });
  });

  it('watered crop grows exactly one day and resets watered state', () => {
    let state = newGameState(1);
    state = apply(state, { type: 'TILL', plot: 0 }).state;
    state = apply(state, { type: 'PLANT', plot: 0, cropId: 'radish' }).state;
    state = apply(state, { type: 'WATER', plot: 0 }).state;

    state = apply(state, { type: 'SLEEP' }).state;

    expect(state.plots[0]).toMatchObject({
      status: 'planted',
      growthDays: 1,
      wateredToday: false,
    });
  });

  it('harvest returns a mature plot to tilled and adds one crop item', () => {
    const state: GameState = {
      ...newGameState(1),
      plots: newGameState(1).plots.map((plot, index) =>
        index === 0
          ? { status: 'mature', cropId: 'radish', growthDays: 2, wateredToday: false }
          : plot,
      ),
    };

    const result = apply(state, { type: 'HARVEST', plot: 0 });

    expect(result.state.plots[0]).toEqual({ status: 'tilled' });
    expect(result.state.inventory.crop_radish).toBe(1);
    expect(result.events).toContainEqual({
      type: 'HARVESTED',
      plot: 0,
      cropId: 'radish',
      itemId: 'crop_radish',
    });
  });

  it('plant requires tilled plot and seed, then decrements seed', () => {
    const fresh = newGameState(1);

    expect(rootReducer(fresh, { type: 'PLANT', plot: 0, cropId: 'radish' }, mulberry32(1))).toEqual({
      error: 'ERR_BAD_STATE',
    });

    let state = apply(fresh, { type: 'TILL', plot: 0 }).state;
    state = apply(state, { type: 'PLANT', plot: 0, cropId: 'radish' }).state;

    expect(state.inventory.seed_radish).toBe(3);
    expect(state.plots[0]).toMatchObject({
      status: 'planted',
      cropId: 'radish',
      growthDays: 0,
      wateredToday: false,
    });
  });

  it('insufficient energy blocks and leaves state unchanged', () => {
    const state = { ...newGameState(1), energy: 0 };
    const result = rootReducer(state, { type: 'TILL', plot: 0 }, mulberry32(1));

    expect(result).toEqual({ error: 'ERR_NO_ENERGY' });
    expect(state.plots[0]).toEqual({ status: 'empty' });
  });

  it('sleep resets energy and watered flags while advancing the day', () => {
    let state = newGameState(1);
    state = apply(state, { type: 'TILL', plot: 0 }).state;
    state = apply(state, { type: 'PLANT', plot: 0, cropId: 'radish' }).state;
    state = apply(state, { type: 'WATER', plot: 0 }).state;
    state = { ...state, energy: 4 };

    const result = apply(state, { type: 'SLEEP' });

    expect(result.state.day).toBe(2);
    expect(result.state.energy).toBe(100);
    expect(result.state.plots[0]).toMatchObject({ wateredToday: false, growthDays: 1 });
    expect(result.events).toContainEqual({ type: 'DAY_STARTED', day: 2 });
  });

  it('handles buy and sell math including insufficient cases', () => {
    let state = newGameState(1);

    expect(rootReducer(state, { type: 'BUY_SEED', cropId: 'pumpkin', qty: 1 }, mulberry32(1))).toEqual({
      error: 'ERR_NO_COINS',
    });

    state = apply(state, { type: 'BUY_SEED', cropId: 'wheat', qty: 2 }).state;
    expect(state.coins).toBe(30);
    expect(state.inventory.seed_wheat).toBe(2);

    expect(rootReducer(state, { type: 'SELL_ITEM', itemId: 'seed_radish', qty: 1 }, mulberry32(1))).toEqual({
      error: 'ERR_NO_ITEMS',
    });

    state = {
      ...state,
      inventory: { ...state.inventory, crop_radish: 2 },
    };
    state = apply(state, { type: 'SELL_ITEM', itemId: 'crop_radish', qty: 1 }).state;

    expect(state.coins).toBe(92);
    expect(state.inventory.crop_radish).toBe(1);
    expect(state.stats.totalEarned).toBe(22);
    expect(state.tasks.t_sell.done).toBe(true);
  });

  it('handles fishing early, hit, and late outcomes with energy spent on all paths', () => {
    const earlyCast = apply(newGameState(1), { type: 'FISH_CAST' }).state;
    const early = apply(earlyCast, { type: 'FISH_RESOLVE', outcome: 'early' }).state;
    expect(early.energy).toBe(92);

    const hitCast = apply(newGameState(1), { type: 'FISH_CAST' }).state;
    const hit = apply(hitCast, { type: 'FISH_RESOLVE', outcome: 'hit' }, () => 0.99).state;
    expect(hit.energy).toBe(92);
    expect(hit.inventory.fish_koi).toBe(1);
    expect(hit.stats.fishCaught.koi).toBe(1);

    const lateCast = apply(newGameState(1), { type: 'FISH_CAST' }).state;
    const late = apply(lateCast, { type: 'FISH_RESOLVE', outcome: 'late' }).state;
    expect(late.energy).toBe(92);
    expect(late.stats.totalCasts).toBe(1);
  });

  it('handles plot unlock pay and insufficient coins', () => {
    const fresh = newGameState(1);
    expect(rootReducer(fresh, { type: 'UNLOCK_PLOT', plot: 8 }, mulberry32(1))).toEqual({
      error: 'ERR_NO_COINS',
    });

    const state = { ...fresh, coins: 150 };
    const unlocked = apply(state, { type: 'UNLOCK_PLOT', plot: 8 }).state;

    expect(unlocked.coins).toBe(0);
    expect(unlocked.plots[8]).toEqual({ status: 'empty' });
  });

  it('completes each task once and grants each reward once', () => {
    let state = newGameState(1);
    const completed: string[] = [];

    for (const plot of [0, 1, 2]) {
      const till = apply(state, { type: 'TILL', plot });
      state = till.state;
      const plant = apply(state, { type: 'PLANT', plot, cropId: 'radish' });
      state = plant.state;
      completed.push(
        ...plant.events
          .filter((event) => event.type === 'TASK_COMPLETED')
          .map((event) => event.taskId),
      );
    }

    expect(completed).toEqual(['t_plant']);
    expect(state.coins).toBe(100);
  });

  it('updates the sound setting without changing gameplay resources', () => {
    const state = newGameState(1);
    const result = rootReducer(
      state,
      { type: 'SET_SOUND', enabled: false } as Action,
      mulberry32(1),
    );

    if ('error' in result) {
      throw new Error(result.error);
    }

    expect(result.state.settings.sound).toBe(false);
    expect(result.state.coins).toBe(80);
    expect(result.state.energy).toBe(100);
    expect(result.events).toEqual([]);
  });
});
