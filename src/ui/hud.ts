import type { Store } from '../core/store';
import { icon } from './icons';
import { strings, t } from '../data/strings';
import { tasks } from '../data/tasks';
import type { GameState } from '../state/types';

export function mountHud(root: HTMLElement, store: Store<GameState>): void {
  document.title = t('app.title');

  const hud = document.createElement('div');
  hud.className = 'hud';
  hud.innerHTML = `
    <div class="hud-status" data-hud-status></div>
    <div class="hud-actions">
      ${hudButton('tasks', 'nav.tasks', true)}
      ${hudButton('inventory', 'nav.inventory')}
      ${hudButton('shop', 'nav.shop')}
      ${hudButton('settings', 'nav.settings')}
    </div>
  `;
  root.append(hud);

  const status = hud.querySelector<HTMLElement>('[data-hud-status]');
  const taskBadge = hud.querySelector<HTMLElement>('[data-task-badge]');

  function render(state: GameState): void {
    const done = tasks.filter((task) => state.tasks[task.id].done).length;
    if (status) {
      status.innerHTML = `
        <span>${t('hud.day', { n: state.day })}</span>
        <span class="hud-chip">${icon('coin')} ${state.coins}</span>
        <span class="hud-chip hud-energy">${icon('energy')} ${state.energy}/100</span>
      `;
    }
    if (taskBadge) {
      taskBadge.textContent = `${done}/${tasks.length}`;
    }
  }

  render(store.getState());
  store.subscribe(render);
}

function hudButton(iconName: Parameters<typeof icon>[0], labelKey: keyof typeof strings, badge = false): string {
  return `<button class="hud-button" type="button" aria-label="${t(labelKey)}" data-panel="${labelKey}">
    ${icon(iconName)}
    ${badge ? '<span class="hud-badge" data-task-badge>0/5</span>' : ''}
  </button>`;
}
