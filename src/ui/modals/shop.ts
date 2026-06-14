import { crops, type CropId } from '../../data/crops';
import { fish } from '../../data/fish';
import {
  cropItemOf,
  fishItemOf,
  itemNameKeyOf,
  sellPriceOf,
  type ItemId,
} from '../../data/items';
import { t, type StringKey } from '../../data/strings';
import type { GameState } from '../../state/types';
import type { Action } from '../../systems/rootReducer';
import { icon } from '../icons';
import type { ModalManager } from '../modalManager';

export type ShopTab = 'buy' | 'sell';

export interface BuyOption {
  cropId: CropId;
  name: string;
  seedPrice: number;
  growthDays: number;
  sellPrice: number;
  maxQty: number;
}

export interface SellRow {
  itemId: ItemId;
  name: string;
  count: number;
  unitPrice: number;
}

export interface ShopModalOptions {
  store: { getState(): GameState };
  modalManager: ModalManager;
  dispatch: (action: Action) => unknown;
  initialTab?: ShopTab;
}

export function getBuyOptions(state: GameState): BuyOption[] {
  return crops.map((crop) => ({
    cropId: crop.id,
    name: t(crop.nameKey as StringKey),
    seedPrice: crop.seedPrice,
    growthDays: crop.growthDays,
    sellPrice: crop.sellPrice,
    maxQty: Math.min(99, Math.floor(state.coins / crop.seedPrice)),
  }));
}

export function getSellRows(state: GameState): SellRow[] {
  const itemOrder: ItemId[] = [
    ...crops.map((crop) => cropItemOf(crop.id)),
    ...fish.map((entry) => fishItemOf(entry.id)),
  ];

  return itemOrder.flatMap((itemId) => {
    const count = state.inventory[itemId] ?? 0;
    const unitPrice = sellPriceOf(itemId);
    if (count <= 0 || unitPrice === undefined) {
      return [];
    }
    return [
      {
        itemId,
        name: t(itemNameKeyOf(itemId) as StringKey),
        count,
        unitPrice,
      },
    ];
  });
}

export function openShopModal({
  store,
  modalManager,
  dispatch,
  initialTab = 'buy',
}: ShopModalOptions): void {
  const handle = modalManager.open({ title: t('shop.title'), className: 'shop-modal' });
  let activeTab: ShopTab = initialTab;
  const buyQty: Partial<Record<CropId, number>> = {};
  const sellQty: Partial<Record<ItemId, number>> = {};

  function render(): void {
    handle.body.innerHTML = '';

    const tabs = document.createElement('div');
    tabs.className = 'shop-tabs';
    tabs.append(tabButton('buy'), tabButton('sell'));
    handle.body.append(tabs);

    if (activeTab === 'buy') {
      renderBuy(handle.body);
    } else {
      renderSell(handle.body);
    }
  }

  function tabButton(tab: ShopTab): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = 'shop-tab';
    button.type = 'button';
    button.setAttribute('aria-pressed', activeTab === tab ? 'true' : 'false');
    button.textContent = t(tab === 'buy' ? 'shop.buy' : 'shop.sell');
    button.addEventListener('click', () => {
      activeTab = tab;
      render();
    });
    return button;
  }

  function renderBuy(body: HTMLElement): void {
    const list = document.createElement('div');
    list.className = 'shop-list';

    for (const option of getBuyOptions(store.getState())) {
      const qty = option.maxQty > 0 ? clamp(buyQty[option.cropId] ?? 1, 1, option.maxQty) : 0;
      buyQty[option.cropId] = qty;

      const card = document.createElement('section');
      card.className = 'shop-card';
      card.innerHTML = `
        <span class="item-icon">${icon('seed')}</span>
        <div class="shop-info">
          <strong>${option.name}</strong>
          <span>${t('shop.seedLine', { price: option.seedPrice })}</span>
          <span>${t('shop.cropLine', { days: option.growthDays, price: option.sellPrice })}</span>
        </div>
      `;

      const actions = document.createElement('div');
      actions.className = 'shop-actions';
      actions.append(
        stepperButton('-', qty <= 1, () => {
          buyQty[option.cropId] = qty - 1;
          render();
        }),
        quantityLabel(qty),
        stepperButton('+', qty >= option.maxQty, () => {
          buyQty[option.cropId] = qty + 1;
          render();
        }),
        actionButton(t('shop.buy'), option.maxQty < 1, () => {
          if (qty > 0) {
            dispatch({ type: 'BUY_SEED', cropId: option.cropId, qty });
            render();
          }
        }),
      );

      card.append(actions);
      list.append(card);
    }

    body.append(list);
  }

  function renderSell(body: HTMLElement): void {
    const rows = getSellRows(store.getState());
    if (rows.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = t('shop.emptySell');
      body.append(empty);
      return;
    }

    const list = document.createElement('div');
    list.className = 'shop-list';

    for (const row of rows) {
      const qty = clamp(sellQty[row.itemId] ?? 1, 1, row.count);
      sellQty[row.itemId] = qty;

      const card = document.createElement('section');
      card.className = 'shop-card shop-sell-row';
      card.innerHTML = `
        <span class="item-icon">${icon(row.itemId.startsWith('fish_') ? 'fish' : 'harvest')}</span>
        <div class="shop-info">
          <strong>${row.name} ×${row.count}</strong>
          <span>${t('shop.unitPrice', { price: row.unitPrice })}</span>
          <span>${t('shop.total', { total: row.unitPrice * qty })}</span>
        </div>
      `;

      const actions = document.createElement('div');
      actions.className = 'shop-actions';
      actions.append(
        stepperButton('-', qty <= 1, () => {
          sellQty[row.itemId] = qty - 1;
          render();
        }),
        quantityLabel(qty),
        stepperButton('+', qty >= row.count, () => {
          sellQty[row.itemId] = qty + 1;
          render();
        }),
        actionButton(t('shop.sell'), false, () => {
          dispatch({ type: 'SELL_ITEM', itemId: row.itemId, qty });
          render();
        }),
        actionButton(t('shop.sellAll'), false, () => {
          dispatch({ type: 'SELL_ITEM', itemId: row.itemId, qty: row.count });
          render();
        }),
      );

      card.append(actions);
      list.append(card);
    }

    body.append(list);
  }

  render();
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

function stepperButton(label: string, disabled: boolean, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = 'stepper-button';
  button.type = 'button';
  button.disabled = disabled;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function quantityLabel(qty: number): HTMLElement {
  const label = document.createElement('span');
  label.className = 'quantity-label';
  label.textContent = String(qty);
  return label;
}

function actionButton(label: string, disabled: boolean, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = 'primary-action compact-action';
  button.type = 'button';
  button.disabled = disabled;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}
