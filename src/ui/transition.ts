import type { Store } from '../core/store';
import { t } from '../data/strings';
import type { GameState } from '../state/types';
import type { Action } from '../systems/rootReducer';

export interface DayTransitionController {
  startSleep(): void;
  isLocked(): boolean;
}

export interface DayTransitionOptions {
  store: Store<GameState>;
  dispatch: (action: Action) => unknown;
  closeOverlays: () => void;
}

const fadeInMs = 300;
const splashMs = 800;
const fadeOutMs = 300;

export function mountDayTransition(
  root: HTMLElement,
  { store, dispatch, closeOverlays }: DayTransitionOptions,
): DayTransitionController {
  let locked = false;
  let overlay: HTMLElement | undefined;
  let timers: number[] = [];

  function clearTimers(): void {
    for (const timer of timers) {
      window.clearTimeout(timer);
    }
    timers = [];
  }

  function finish(): void {
    clearTimers();
    overlay?.remove();
    overlay = undefined;
    locked = false;
  }

  return {
    startSleep() {
      if (locked) {
        return;
      }

      locked = true;
      closeOverlays();

      overlay = document.createElement('div');
      overlay.className = 'day-transition';
      overlay.dataset.uiLock = 'true';
      overlay.innerHTML = '<div class="day-transition-label" data-day-label></div>';
      root.append(overlay);

      window.requestAnimationFrame(() => overlay?.classList.add('is-visible'));

      timers.push(
        window.setTimeout(() => {
          dispatch({ type: 'SLEEP' });
          const label = overlay?.querySelector<HTMLElement>('[data-day-label]');
          if (label) {
            label.textContent = t('hud.day', { n: store.getState().day });
          }
          overlay?.classList.add('is-splash');
        }, fadeInMs),
      );

      timers.push(
        window.setTimeout(() => {
          overlay?.classList.add('is-leaving');
        }, fadeInMs + splashMs),
      );

      timers.push(window.setTimeout(finish, fadeInMs + splashMs + fadeOutMs));
    },

    isLocked() {
      return locked;
    },
  };
}
