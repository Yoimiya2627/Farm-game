import type { EventBus } from '../core/bus';
import { t, type StringKey } from '../data/strings';
import { tasks } from '../data/tasks';
import type { ErrorCode, GameEvent } from '../state/types';
import { formatReward } from './rewards';

const errorStringByCode: Record<ErrorCode, StringKey> = {
  ERR_NO_ENERGY: 'err.noEnergy',
  ERR_NO_COINS: 'err.noCoins',
  ERR_NO_SEED: 'err.noSeed',
  ERR_NO_ITEMS: 'err.noItems',
  ERR_BAD_STATE: 'err.badState',
  ERR_LOCKED: 'err.locked',
};

export interface ToastApi {
  show(message: string): void;
}

type EconomyToastEvent = Extract<GameEvent, { type: 'BOUGHT' | 'SOLD' }>;

export function getEconomyToastMessage(event: EconomyToastEvent): string {
  if (event.type === 'BOUGHT') {
    return t('shop.boughtToast', { total: event.coins });
  }
  return t('shop.soldToast', { total: event.coins });
}

export function mountToasts(root: HTMLElement, bus: EventBus): ToastApi {
  const host = document.createElement('div');
  host.className = 'toast-host';
  root.append(host);

  const api: ToastApi = {
    show(message) {
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.textContent = message;
      while (host.childElementCount >= 3) {
        host.firstElementChild?.remove();
      }
      host.append(toast);
      window.setTimeout(() => toast.remove(), 2000);
    },
  };

  bus.subscribe('ACTION_FAILED', (event) => api.show(t(errorStringByCode[event.code])));
  bus.subscribe('BOUGHT', (event) => api.show(getEconomyToastMessage(event)));
  bus.subscribe('SOLD', (event) => api.show(getEconomyToastMessage(event)));
  bus.subscribe('TASK_COMPLETED', (event) => {
    const task = tasks.find((entry) => entry.id === event.taskId);
    if (task) {
      api.show(
        t('task.done', {
          name: t(task.nameKey as StringKey),
          reward: formatReward(task.reward),
        }),
      );
    }
  });
  bus.subscribe('TASKS_ALL_DONE', () => api.show(t('task.allDone')));
  bus.subscribe('SAVE_FAILED', () => api.show(t('save.fail')));
  bus.subscribe('GAME_RESET', () => api.show(t('reset.done')));

  return api;
}
