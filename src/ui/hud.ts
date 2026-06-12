import type { Store } from '../core/store';
import { icon } from './icons';
import { strings, t } from '../data/strings';
import { tasks } from '../data/tasks';
import type { GameState } from '../state/types';

export type HudPanelId = 'tasks' | 'inventory' | 'shop' | 'settings';

export function mountHud(
  root: HTMLElement,
  store: Store<GameState>,
  onOpenPanel: (panel: HudPanelId) => void = () => undefined,
): void {
  document.title = t('app.title');

  const hud = document.createElement('div');
  hud.className = 'hud';
  hud.innerHTML = `
    <div class="hud-status" data-hud-status></div>
    <div class="hud-actions">
      ${hudButton('tasks', 'nav.tasks', 'tasks', true)}
      ${hudButton('inventory', 'nav.inventory', 'inventory')}
      ${hudButton('shop', 'nav.shop', 'shop')}
      ${hudButton('settings', 'nav.settings', 'settings')}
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

  for (const button of hud.querySelectorAll<HTMLButtonElement>('[data-panel]')) {
    button.addEventListener('click', () => {
      onOpenPanel(button.dataset.panel as HudPanelId);
    });
  }
}

function hudButton(
  iconName: Parameters<typeof icon>[0],
  labelKey: keyof typeof strings,
  panel: HudPanelId,
  badge = false,
): string {
  return `<button class="hud-button" type="button" aria-label="${t(labelKey)}" data-panel="${panel}">
    ${icon(iconName)}
    ${badge ? '<span class="hud-badge" data-task-badge>0/5</span>' : ''}
  </button>`;
}
