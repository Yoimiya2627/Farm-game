import type { ItemId } from '../data/items';
import type { GameState } from '../state/types';

export function itemCount(state: GameState, itemId: ItemId): number {
  return state.inventory[itemId] ?? 0;
}

export function addItem(state: GameState, itemId: ItemId, qty: number): GameState {
  return {
    ...state,
    inventory: {
      ...state.inventory,
      [itemId]: itemCount(state, itemId) + qty,
    },
  };
}

export function removeItem(state: GameState, itemId: ItemId, qty: number): GameState {
  const remaining = itemCount(state, itemId) - qty;
  const inventory = { ...state.inventory };
  if (remaining > 0) {
    inventory[itemId] = remaining;
  } else {
    delete inventory[itemId];
  }

  return {
    ...state,
    inventory,
  };
}
