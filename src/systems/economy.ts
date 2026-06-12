import { cropById, type CropId } from '../data/crops';
import { seedOf, sellPriceOf, type ItemId } from '../data/items';
import type { GameState } from '../state/types';
import { addItem, itemCount, removeItem } from './inventory';
import { fail, ok, type SystemResult } from './types';

export function buySeed(state: GameState, cropId: CropId, qty: number): SystemResult {
  const normalizedQty = normalizeQty(qty);
  const crop = cropById[cropId];
  const cost = crop.seedPrice * normalizedQty;
  if (state.coins < cost) {
    return fail('ERR_NO_COINS');
  }

  const itemId = seedOf(cropId);
  const withSeeds = addItem(state, itemId, normalizedQty);
  const next = {
    ...withSeeds,
    coins: withSeeds.coins - cost,
  };

  return ok(next, [{ type: 'BOUGHT', cropId, qty: normalizedQty, coins: cost }]);
}

export function sellItem(state: GameState, itemId: ItemId, qty: number): SystemResult {
  const price = sellPriceOf(itemId);
  if (price === undefined) {
    return fail('ERR_NO_ITEMS');
  }

  const normalizedQty = normalizeQty(qty);
  if (itemCount(state, itemId) < normalizedQty) {
    return fail('ERR_NO_ITEMS');
  }

  const earned = price * normalizedQty;
  const withoutItems = removeItem(state, itemId, normalizedQty);
  const next = {
    ...withoutItems,
    coins: withoutItems.coins + earned,
    stats: {
      ...withoutItems.stats,
      totalEarned: withoutItems.stats.totalEarned + earned,
    },
  };

  return ok(next, [{ type: 'SOLD', itemId, qty: normalizedQty, coins: earned }]);
}

function normalizeQty(qty: number): number {
  return Math.max(1, Math.min(99, Math.trunc(qty)));
}
