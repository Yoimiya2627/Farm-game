import { describe, expect, it } from 'vitest';
import { newGameState } from '../src/state/initial';
import type { GameState } from '../src/state/types';
import { rootReducer } from '../src/systems/rootReducer';
import { getInventoryStacks } from '../src/ui/modals/inventory';
import { getBuyOptions, getSellRows } from '../src/ui/modals/shop';

describe('shop and inventory models', () => {
  it('caps buy quantities at affordable amount and the 99 item limit', () => {
    const fresh = newGameState(1);
    expect(getBuyOptions(fresh).map((option) => [option.cropId, option.maxQty])).toEqual([
      ['radish', 8],
      ['wheat', 3],
      ['tomato', 1],
      ['pumpkin', 0],
    ]);

    const rich = { ...fresh, coins: 2000 };
    expect(getBuyOptions(rich)[0]).toMatchObject({ cropId: 'radish', maxQty: 99 });

    const result = rootReducer(rich, { type: 'BUY_SEED', cropId: 'radish', qty: 99 }, () => 0);
    expect('state' in result).toBe(true);
    if (!('state' in result)) {
      return;
    }
    expect(result.state.inventory.seed_radish).toBe(103);
    expect(result.state.coins).toBe(1010);
  });

  it('builds sell rows only for owned crops and fish', () => {
    const state: GameState = {
      ...newGameState(1),
      inventory: {
        seed_radish: 4,
        crop_radish: 2,
        fish_carp: 1,
      },
    };

    expect(getSellRows(state)).toEqual([
      { itemId: 'crop_radish', name: '萝卜', count: 2, unitPrice: 22 },
      { itemId: 'fish_carp', name: '鲤鱼', count: 1, unitPrice: 30 },
    ]);
  });

  it('shows all owned seed, crop, and fish stacks in the inventory model', () => {
    const state: GameState = {
      ...newGameState(1),
      inventory: {
        seed_radish: 4,
        crop_radish: 2,
        fish_carp: 1,
      },
    };

    expect(getInventoryStacks(state).map((stack) => [stack.itemId, stack.name, stack.count, stack.kind])).toEqual([
      ['seed_radish', '萝卜种子', 4, 'seed'],
      ['crop_radish', '萝卜', 2, 'crop'],
      ['fish_carp', '鲤鱼', 1, 'fish'],
    ]);
  });
});
