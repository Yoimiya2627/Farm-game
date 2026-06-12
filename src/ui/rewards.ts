import { itemNameKeyOf, type ItemId } from '../data/items';
import type { TaskReward } from '../data/tasks';
import { t, type StringKey } from '../data/strings';

export function formatReward(reward: TaskReward): string {
  if (reward.coins) {
    return `+${reward.coins}`;
  }

  if (reward.items) {
    return Object.entries(reward.items)
      .map(([itemId, qty]) => `${t(itemNameKeyOf(itemId as ItemId) as StringKey)} ×${qty}`)
      .join(', ');
  }

  return '';
}
