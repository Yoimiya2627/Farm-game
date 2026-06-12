import type { EventBus } from '../core/bus';
import { itemNameKeyOf } from '../data/items';
import { strings, t, type StringKey } from '../data/strings';
import { tasks } from '../data/tasks';
import type { ErrorCode } from '../state/types';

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

  return api;
}

function formatReward(reward: (typeof tasks)[number]['reward']): string {
  if ('coins' in reward && reward.coins) {
    return `+${reward.coins}`;
  }
  if ('items' in reward && reward.items) {
    return Object.entries(reward.items)
      .map(([itemId, qty]) => `${t(itemNameKeyOf(itemId as keyof typeof reward.items) as StringKey)} ×${qty}`)
      .join(', ');
  }
  return strings['app.title'];
}
