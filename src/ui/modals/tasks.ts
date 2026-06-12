import { tasks, type TaskId } from '../../data/tasks';
import { t, type StringKey } from '../../data/strings';
import type { GameState } from '../../state/types';
import type { ModalManager } from '../modalManager';
import { formatReward } from '../rewards';

export interface TaskRow {
  id: TaskId;
  name: string;
  progressText: string;
  rewardText: string;
  done: boolean;
}

export interface TasksModalOptions {
  store: { getState(): GameState };
  modalManager: ModalManager;
}

export function getTaskRows(state: GameState): TaskRow[] {
  return tasks.map((task) => {
    const progress = state.tasks[task.id];
    return {
      id: task.id,
      name: t(task.nameKey as StringKey),
      progressText: `${Math.min(progress.progress, task.targetCount)}/${task.targetCount}`,
      rewardText: formatReward(task.reward),
      done: progress.done,
    };
  });
}

export function openTasksModal({ store, modalManager }: TasksModalOptions): void {
  const handle = modalManager.open({ title: t('tasks.title'), className: 'tasks-modal' });
  const list = document.createElement('div');
  list.className = 'task-list';

  for (const row of getTaskRows(store.getState())) {
    const item = document.createElement('section');
    item.className = 'task-row';
    item.dataset.done = row.done ? 'true' : 'false';
    item.innerHTML = `
      <span class="task-check">${row.done ? '✓' : ''}</span>
      <div class="task-copy">
        <strong>${row.name}</strong>
        <span>${row.progressText}</span>
      </div>
      <span class="task-reward">${row.rewardText}</span>
    `;
    list.append(item);
  }

  handle.body.append(list);
}
