import type { ItemId } from './items';

export type TaskEvent = 'PLANTED' | 'WATERED' | 'HARVESTED' | 'SOLD' | 'FISH_CAUGHT';

export interface TaskReward {
  coins?: number;
  items?: Partial<Record<ItemId, number>>;
}

export interface TaskDefinition {
  id: TaskId;
  nameKey: string;
  event: TaskEvent;
  targetCount: number;
  reward: TaskReward;
}

export type TaskId = 't_plant' | 't_water' | 't_harvest' | 't_sell' | 't_fish';

export const tasks = [
  {
    id: 't_plant',
    nameKey: 'task.t_plant',
    event: 'PLANTED',
    targetCount: 2,
    reward: { coins: 20 },
  },
  {
    id: 't_water',
    nameKey: 'task.t_water',
    event: 'WATERED',
    targetCount: 2,
    reward: { items: { seed_radish: 2 } },
  },
  {
    id: 't_harvest',
    nameKey: 'task.t_harvest',
    event: 'HARVESTED',
    targetCount: 2,
    reward: { coins: 30 },
  },
  {
    id: 't_sell',
    nameKey: 'task.t_sell',
    event: 'SOLD',
    targetCount: 1,
    reward: { coins: 40 },
  },
  {
    id: 't_fish',
    nameKey: 'task.t_fish',
    event: 'FISH_CAUGHT',
    targetCount: 1,
    reward: { coins: 50 },
  },
] as const satisfies readonly TaskDefinition[];
