import type { Store } from '../core/store';
import { t } from '../data/strings';
import type { GameState } from '../state/types';
import { selectCurrentObjective, type CurrentObjective } from '../systems/guidance';
import type { Action } from '../systems/rootReducer';
import type { ModalManager } from './modalManager';
import type { ShopTab } from './modals/shop';

export interface GuidanceUiOptions {
  store: Store<GameState>;
  dispatch: (action: Action) => unknown;
  modalManager: ModalManager;
  openShop: (tab?: ShopTab) => void;
  openHouse: () => void;
  openTasks: () => void;
  openFishing: () => void;
  openInventory: () => void;
  closePopovers: () => void;
  isLocked: () => boolean;
}

export function acknowledgeGuidanceMoment(
  objective: CurrentObjective,
  dispatch: (action: Action) => unknown,
  schedule: (callback: () => void) => unknown = (callback) => window.setTimeout(callback, 0),
): void {
  const { momentId } = objective;
  if (!momentId) {
    return;
  }

  schedule(() => {
    dispatch({ type: 'MARK_GUIDANCE_MOMENT', momentId });
  });
}

export function mountGuidance(root: HTMLElement, options: GuidanceUiOptions): void {
  const layer = document.createElement('div');
  layer.className = 'guidance-layer';

  const card = document.createElement('article');
  card.className = 'guidance-objective';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  layer.append(card);
  root.append(layer);

  let lastObjectiveId: string | undefined;
  let welcomeOpen = false;
  let welcomeRetryQueued = false;

  function render(state: GameState): void {
    const objective = selectCurrentObjective(state);
    if (lastObjectiveId !== undefined && lastObjectiveId !== objective.id) {
      clearGuidanceHighlights();
    }
    lastObjectiveId = objective.id;

    if (!state.guidance.welcomeSeen) {
      layer.hidden = true;
      openWelcomeIfNeeded();
      return;
    }

    layer.hidden = false;
    card.innerHTML = '';

    const copy = document.createElement('div');
    copy.className = 'guidance-copy';

    const label = document.createElement('span');
    label.className = 'guidance-label';
    label.textContent = t('guidance.objective.label');

    const title = document.createElement('strong');
    title.className = 'guidance-title';
    title.textContent = t(objective.titleKey);

    const description = document.createElement('span');
    description.className = 'guidance-description';
    description.textContent = t(objective.descriptionKey);

    copy.append(label, title, description);

    const meta = document.createElement('div');
    meta.className = 'guidance-meta';
    if (objective.progress) {
      const progress = document.createElement('span');
      progress.className = 'guidance-progress';
      progress.textContent = t('guidance.progress', {
        current: objective.progress.current,
        target: objective.progress.target,
      });
      meta.append(progress);
    }

    const button = document.createElement('button');
    button.className = 'guidance-cta';
    button.type = 'button';
    button.textContent = t(objective.ctaLabelKey);
    meta.append(button);

    card.append(copy, meta);
    acknowledgeGuidanceMoment(objective, options.dispatch);
  }

  function openWelcomeIfNeeded(): void {
    if (welcomeOpen || options.modalManager.isOpen()) {
      if (!welcomeRetryQueued && options.modalManager.isOpen()) {
        welcomeRetryQueued = true;
        window.setTimeout(() => {
          welcomeRetryQueued = false;
          if (!options.store.getState().guidance.welcomeSeen && !options.modalManager.isOpen()) {
            render(options.store.getState());
          }
        }, 0);
      }
      return;
    }

    welcomeOpen = true;
    const handle = options.modalManager.open({
      title: t('guidance.welcome.title'),
      className: 'welcome-modal',
      dismissible: false,
      onClose: () => {
        welcomeOpen = false;
        if (!options.store.getState().guidance.welcomeSeen) {
          options.dispatch({ type: 'MARK_WELCOME_SEEN' });
        }
      },
    });

    const body = document.createElement('p');
    body.className = 'welcome-copy';
    body.textContent = t('guidance.welcome.body');

    const start = document.createElement('button');
    start.className = 'primary-action welcome-start';
    start.type = 'button';
    start.textContent = t('guidance.welcome.start');
    start.addEventListener('click', () => {
      options.dispatch({ type: 'MARK_WELCOME_SEEN' });
      handle.close();
    });

    handle.body.append(body, start);
  }

  function activateCurrentObjective(): void {
    if (options.isLocked()) {
      return;
    }

    const objective = selectCurrentObjective(options.store.getState());
    activateObjective(objective, options);
  }

  card.addEventListener('click', activateCurrentObjective);
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateCurrentObjective();
    }
  });
  window.addEventListener('farm:guidance-clear-ui-highlight', clearHudButtonHighlights);

  render(options.store.getState());
  options.store.subscribe(render);
}

function activateObjective(objective: CurrentObjective, options: GuidanceUiOptions): void {
  options.closePopovers();
  clearGuidanceHighlights();

  switch (objective.cta.type) {
    case 'focusPlot':
      window.dispatchEvent(new CustomEvent('farm:guidance-highlight', {
        detail: { kind: 'plot', plotIndices: objective.cta.plotIndices },
      }));
      return;
    case 'openShopBuy':
      options.openShop('buy');
      return;
    case 'openShopSell':
      options.openShop('sell');
      return;
    case 'openHouse':
      options.openHouse();
      return;
    case 'openTasks':
      options.openTasks();
      return;
    case 'openFishing':
      options.openFishing();
      return;
    case 'openInventory':
      options.openInventory();
      return;
    case 'highlightSceneObject':
      window.dispatchEvent(new CustomEvent('farm:guidance-highlight', {
        detail: { kind: 'sceneObject', target: objective.cta.target },
      }));
      return;
    case 'highlightHudButton':
      highlightHudButton(objective.cta.target);
      return;
  }
}

function clearGuidanceHighlights(): void {
  window.dispatchEvent(new CustomEvent('farm:guidance-highlight', { detail: { kind: 'clear' } }));
  clearHudButtonHighlights();
}

function highlightHudButton(panel: string): void {
  clearGuidanceHighlights();
  document
    .querySelector<HTMLButtonElement>(`.hud-button[data-panel="${panel}"]`)
    ?.classList.add('is-guidance-highlight');
}

function clearHudButtonHighlights(): void {
  for (const button of document.querySelectorAll('.hud-button.is-guidance-highlight')) {
    button.classList.remove('is-guidance-highlight');
  }
}
