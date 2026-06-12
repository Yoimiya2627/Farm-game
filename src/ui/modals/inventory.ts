import { crops } from '../../data/crops';
import { fish } from '../../data/fish';
import {
  cropItemOf,
  fishItemOf,
  itemNameKeyOf,
  seedOf,
  type ItemId,
} from '../../data/items';
import { t, type StringKey } from '../../data/strings';
import type { GameState } from '../../state/types';
import { icon, type IconName } from '../icons';
import type { ModalManager } from '../modalManager';

export type InventoryItemKind = 'seed' | 'crop' | 'fish';

export interface InventoryStack {
  itemId: ItemId;
  name: string;
  count: number;
  kind: InventoryItemKind;
  description: string;
}

export interface InventoryModalOptions {
  store: { getState(): GameState };
  modalManager: ModalManager;
}

export function getInventoryStacks(state: GameState): InventoryStack[] {
  const itemOrder: ItemId[] = [
    ...crops.map((crop) => seedOf(crop.id)),
    ...crops.map((crop) => cropItemOf(crop.id)),
    ...fish.map((entry) => fishItemOf(entry.id)),
  ];

  return itemOrder.flatMap((itemId) => {
    const count = state.inventory[itemId] ?? 0;
    if (count <= 0) {
      return [];
    }
    const kind = itemKind(itemId);
    return [
      {
        itemId,
        name: t(itemNameKeyOf(itemId) as StringKey),
        count,
        kind,
        description: t(descriptionKey(kind)),
      },
    ];
  });
}

export function openInventoryModal({ store, modalManager }: InventoryModalOptions): void {
  const handle = modalManager.open({ title: t('inventory.title'), className: 'inventory-modal' });
  let selected: ItemId | undefined;

  function render(): void {
    const stacks = getInventoryStacks(store.getState());
    selected = selected && stacks.some((stack) => stack.itemId === selected) ? selected : stacks[0]?.itemId;
    handle.body.innerHTML = '';

    if (stacks.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = t('inventory.empty');
      handle.body.append(empty);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'inventory-grid';
    for (const stack of stacks) {
      const button = document.createElement('button');
      button.className = 'inventory-stack';
      button.type = 'button';
      button.dataset.itemId = stack.itemId;
      button.setAttribute('aria-pressed', stack.itemId === selected ? 'true' : 'false');
      button.innerHTML = `
        <span class="item-icon">${icon(iconForKind(stack.kind))}</span>
        <span class="item-name">${stack.name}</span>
        <span class="item-count">×${stack.count}</span>
      `;
      button.addEventListener('click', () => {
        selected = stack.itemId;
        render();
      });
      grid.append(button);
    }

    const selectedStack = stacks.find((stack) => stack.itemId === selected) ?? stacks[0];
    const description = document.createElement('div');
    description.className = 'inventory-description';
    description.textContent = selectedStack.description;

    handle.body.append(grid, description);
  }

  render();
}

function itemKind(itemId: ItemId): InventoryItemKind {
  if (itemId.startsWith('seed_')) {
    return 'seed';
  }
  if (itemId.startsWith('crop_')) {
    return 'crop';
  }
  return 'fish';
}

function descriptionKey(kind: InventoryItemKind): StringKey {
  switch (kind) {
    case 'seed':
      return 'inventory.seedDesc';
    case 'crop':
      return 'inventory.cropDesc';
    case 'fish':
      return 'inventory.fishDesc';
  }
}

function iconForKind(kind: InventoryItemKind): IconName {
  switch (kind) {
    case 'seed':
      return 'seed';
    case 'crop':
      return 'harvest';
    case 'fish':
      return 'fish';
  }
}
