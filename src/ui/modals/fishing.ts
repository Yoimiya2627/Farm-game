import type { DispatchResult } from '../../core/dispatch';
import type { Store } from '../../core/store';
import { energyCosts, fishingTimings } from '../../data/balance';
import { fishById } from '../../data/fish';
import { t, type StringKey } from '../../data/strings';
import type { SceneTapDetail } from '../../game/FarmScene';
import type { GameState } from '../../state/types';
import {
  rollBiteDelay,
  type FishOutcome,
} from '../../systems/fishing';
import type { Action } from '../../systems/rootReducer';
import { icon } from '../icons';
import type { ModalManager } from '../modalManager';
import type { DayTransitionController } from '../transition';

export type FishingPhaseState =
  | { phase: 'idle' }
  | { phase: 'waiting' }
  | { phase: 'bite' }
  | { phase: 'result'; outcome: FishOutcome; fishName?: string };

export interface FishingViewModel {
  status: string;
  primaryLabel: string;
  primaryDisabled: boolean;
  showBite: boolean;
}

export interface FishingModalOptions {
  store: Store<GameState>;
  modalManager: ModalManager;
  dispatch: (action: Action) => DispatchResult;
  rng: () => number;
  transition: DayTransitionController;
  closePopovers: () => void;
}

export interface FishingModalController {
  open(): void;
}

export function getFishingViewModel(
  state: GameState,
  phase: FishingPhaseState,
): FishingViewModel {
  if (phase.phase === 'waiting') {
    return {
      status: t('fish.waiting'),
      primaryLabel: t('fish.reel'),
      primaryDisabled: false,
      showBite: false,
    };
  }

  if (phase.phase === 'bite') {
    return {
      status: t('fish.reel'),
      primaryLabel: t('fish.reel'),
      primaryDisabled: false,
      showBite: true,
    };
  }

  if (phase.phase === 'result') {
    return {
      status: resultText(phase),
      primaryLabel: t('fish.again'),
      primaryDisabled: state.energy < energyCosts.fishCast,
      showBite: phase.outcome === 'hit',
    };
  }

  const hasEnergy = state.energy >= energyCosts.fishCast;
  return {
    status: hasEnergy ? t('fish.idle') : t('fish.needEnergy'),
    primaryLabel: t('fish.start'),
    primaryDisabled: !hasEnergy,
    showBite: false,
  };
}

export function getFishingActionClass(primary: boolean): string {
  return primary ? 'primary-action fishing-primary' : 'secondary-action';
}

export function mountFishingModal({
  store,
  modalManager,
  dispatch,
  rng,
  transition,
  closePopovers,
}: FishingModalOptions): FishingModalController {
  window.addEventListener('farm:scene-tap', (event) => {
    if (transition.isLocked()) {
      return;
    }

    const detail = (event as CustomEvent<SceneTapDetail>).detail;
    if (detail.kind === 'pond') {
      closePopovers();
      openFishingModal({ store, modalManager, dispatch, rng });
    }
  });

  return {
    open: () => openFishingModal({ store, modalManager, dispatch, rng }),
  };
}

function openFishingModal({
  store,
  modalManager,
  dispatch,
  rng,
}: Pick<FishingModalOptions, 'store' | 'modalManager' | 'dispatch' | 'rng'>): void {
  let phase: FishingPhaseState = { phase: 'idle' };
  let timers: number[] = [];

  const clearTimers = () => {
    for (const timer of timers) {
      window.clearTimeout(timer);
    }
    timers = [];
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden' && (phase.phase === 'waiting' || phase.phase === 'bite')) {
      finish('late');
    }
  };

  const handle = modalManager.open({
    title: t('fish.title'),
    className: 'fishing-modal',
    dismissible: false,
    onClose: () => {
      clearTimers();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    },
  });
  document.addEventListener('visibilitychange', onVisibilityChange);

  function startCast(): void {
    const result = dispatch({ type: 'FISH_CAST' });
    if (!result.ok) {
      render();
      return;
    }

    clearTimers();
    phase = { phase: 'waiting' };
    render();

    timers.push(
      window.setTimeout(() => {
        phase = { phase: 'bite' };
        render();
        timers.push(window.setTimeout(() => finish('late'), fishingTimings.reactionWindowMs));
      }, rollBiteDelay(rng)),
    );
  }

  function finish(outcome: FishOutcome): void {
    clearTimers();
    const result = dispatch({ type: 'FISH_RESOLVE', outcome });
    let fishName: string | undefined;
    if (result.ok) {
      const caught = result.events.find((event) => event.type === 'FISH_CAUGHT');
      if (caught?.type === 'FISH_CAUGHT') {
        fishName = t(fishById[caught.fishId].nameKey as StringKey);
      }
    }
    phase = outcome === 'hit' ? { phase: 'result', outcome, fishName } : { phase: 'result', outcome };
    render();
  }

  function render(): void {
    const state = store.getState();
    const model = getFishingViewModel(state, phase);
    const closeButton = handle.panel.querySelector<HTMLButtonElement>('.modal-close');
    if (closeButton) {
      closeButton.disabled = phase.phase === 'waiting' || phase.phase === 'bite';
    }

    handle.body.innerHTML = '';
    const pond = document.createElement('div');
    pond.className = `fishing-pond phase-${phase.phase}`;
    pond.innerHTML = `
      <div class="fishing-water">
        <div class="fishing-bobber"></div>
        ${model.showBite ? '<div class="bite-mark">!</div>' : ''}
      </div>
    `;

    const status = document.createElement('div');
    status.className = 'fishing-status';
    if (phase.phase === 'result') {
      status.classList.add('fishing-result-card');
      status.innerHTML = `${icon('fish')} <span>${model.status}</span>`;
    } else {
      status.textContent = model.status;
    }

    handle.body.append(pond, status);

    if (phase.phase === 'result') {
      const actions = document.createElement('div');
      actions.className = 'modal-actions';
      actions.append(
        resultButton(t('fish.again'), true, model.primaryDisabled, 'again', () => startCast()),
        resultButton(t('fish.leave'), false, false, 'leave', () => modalManager.close()),
      );
      handle.body.append(actions);
      return;
    }

    const primary = document.createElement('button');
    primary.className = getFishingActionClass(true);
    primary.dataset.fishingAction = phase.phase === 'idle' ? 'cast' : 'reel';
    primary.type = 'button';
    primary.disabled = model.primaryDisabled;
    primary.innerHTML = `${icon(phase.phase === 'idle' ? 'fish' : 'harvest')} <span>${model.primaryLabel}</span>`;
    primary.addEventListener('click', () => {
      if (phase.phase === 'idle') {
        startCast();
      } else if (phase.phase === 'waiting') {
        finish('early');
      } else if (phase.phase === 'bite') {
        finish('hit');
      }
    });
    handle.body.append(primary);
  }

  render();
}

function resultText(phase: Extract<FishingPhaseState, { phase: 'result' }>): string {
  if (phase.outcome === 'hit') {
    return t('fish.caught', { name: phase.fishName ?? '' });
  }
  return t(phase.outcome === 'early' ? 'fish.early' : 'fish.late');
}

function resultButton(
  label: string,
  primary: boolean,
  disabled: boolean,
  actionName: string,
  onClick: () => void,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = getFishingActionClass(primary);
  button.dataset.fishingAction = actionName;
  button.type = 'button';
  button.disabled = disabled;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}
