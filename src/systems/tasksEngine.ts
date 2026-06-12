import { tasks, type TaskEvent, type TaskReward } from '../data/tasks';
import type { GameEvent, GameState, ItemId } from '../state/types';
import { addItem } from './inventory';

export interface TaskResult {
  state: GameState;
  events: GameEvent[];
}

export function tasksReducer(state: GameState, events: GameEvent[]): TaskResult {
  let next = state;
  const taskEvents: GameEvent[] = [];
  const wasAllDone = areAllTasksDone(next);

  for (const event of events) {
    for (const task of tasks) {
      if (task.event !== taskEventFor(event) || next.tasks[task.id].done) {
        continue;
      }

      const current = next.tasks[task.id];
      const progress = Math.min(task.targetCount, current.progress + 1);
      const done = progress >= task.targetCount;
      next = {
        ...next,
        tasks: {
          ...next.tasks,
          [task.id]: {
            progress,
            done,
          },
        },
      };

      if (done) {
        next = grantReward(next, task.reward);
        taskEvents.push({ type: 'TASK_COMPLETED', taskId: task.id });
      }
    }
  }

  if (!wasAllDone && areAllTasksDone(next)) {
    taskEvents.push({ type: 'TASKS_ALL_DONE' });
  }

  return {
    state: next,
    events: taskEvents,
  };
}

function grantReward(state: GameState, reward: TaskReward): GameState {
  let next = {
    ...state,
    coins: state.coins + (reward.coins ?? 0),
  };

  if (reward.items) {
    for (const [itemId, qty] of Object.entries(reward.items) as [ItemId, number][]) {
      next = addItem(next, itemId, qty);
    }
  }

  return next;
}

function areAllTasksDone(state: GameState): boolean {
  return tasks.every((task) => state.tasks[task.id].done);
}

function taskEventFor(event: GameEvent): TaskEvent | undefined {
  switch (event.type) {
    case 'PLANTED':
    case 'WATERED':
    case 'HARVESTED':
    case 'SOLD':
    case 'FISH_CAUGHT':
      return event.type;
    default:
      return undefined;
  }
}
