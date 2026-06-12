import { initialResources, lockedPlotIndices, plotCount } from '../data/balance';
import { tasks as taskDefinitions } from '../data/tasks';
import type { GameState, Plot, TaskId, TaskProgress } from './types';

export function newGameState(now: number): GameState {
  const locked = new Set<number>(lockedPlotIndices);
  const plots: Plot[] = Array.from({ length: plotCount }, (_, index) => ({
    status: locked.has(index) ? 'locked' : 'empty',
  }));

  const tasks = Object.fromEntries(
    taskDefinitions.map((task) => [
      task.id,
      {
        progress: 0,
        done: false,
      } satisfies TaskProgress,
    ]),
  ) as Record<TaskId, TaskProgress>;

  return {
    version: 1,
    day: 1,
    coins: initialResources.coins,
    energy: initialResources.energy,
    plots,
    inventory: { ...initialResources.inventory },
    tasks,
    houseLevel: 1,
    stats: {
      totalHarvests: 0,
      totalEarned: 0,
      totalCasts: 0,
      fishCaught: {},
    },
    settings: {
      sound: true,
    },
    createdAt: now,
    updatedAt: now,
  };
}
