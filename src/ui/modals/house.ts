import type { Store } from '../../core/store';
import { t } from '../../data/strings';
import type { SceneTapDetail } from '../../game/FarmScene';
import type { GameState } from '../../state/types';
import { getSleepWarnings } from '../../systems/time';
import { icon } from '../icons';
import type { ModalManager } from '../modalManager';
import type { DayTransitionController } from '../transition';

export function buildSleepWarningLines(state: GameState): string[] {
  const warnings = getSleepWarnings(state);
  return [
    warnings.unwatered > 0 ? t('sleep.warn.unwatered', { n: warnings.unwatered }) : undefined,
    warnings.mature > 0 ? t('sleep.warn.mature', { n: warnings.mature }) : undefined,
  ].filter((line): line is string => line !== undefined);
}

export interface HouseModalOptions {
  store: Store<GameState>;
  modalManager: ModalManager;
  transition: DayTransitionController;
  closePopovers: () => void;
}

export interface HouseModalController {
  open(): void;
}

export function mountHouseModal({
  store,
  modalManager,
  transition,
  closePopovers,
}: HouseModalOptions): HouseModalController {
  window.addEventListener('farm:scene-tap', (event) => {
    if (transition.isLocked()) {
      return;
    }

    const detail = (event as CustomEvent<SceneTapDetail>).detail;
    if (detail.kind === 'house') {
      closePopovers();
      openHousePanel();
    }
  });

  function openHousePanel(): void {
    const state = store.getState();
    const handle = modalManager.open({
      title: t('house.title', { level: state.houseLevel }),
      className: 'house-modal',
    });

    const sleepButton = document.createElement('button');
    sleepButton.className = 'primary-action house-sleep';
    sleepButton.type = 'button';
    sleepButton.innerHTML = `${icon('moon')} <span>${t('action.sleep')}</span>`;
    sleepButton.addEventListener('click', () => {
      const warningLines = buildSleepWarningLines(store.getState());
      if (warningLines.length === 0) {
        transition.startSleep();
        return;
      }
      openSleepConfirm(warningLines);
    });

    const upgrades = document.createElement('div');
    upgrades.className = 'house-upgrades';
    upgrades.append(lockedSlot(t('house.slot2')), lockedSlot(t('house.slot3')));

    handle.body.append(sleepButton, upgrades);
  }

  function openSleepConfirm(lines: string[]): void {
    const handle = modalManager.open({
      title: t('sleep.title'),
      className: 'sleep-confirm-modal',
    });

    const list = document.createElement('ul');
    list.className = 'sleep-warning-list';
    for (const line of lines) {
      const item = document.createElement('li');
      item.textContent = line;
      list.append(item);
    }

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    const cancel = document.createElement('button');
    cancel.className = 'secondary-action';
    cancel.type = 'button';
    cancel.textContent = t('sleep.cancel');
    cancel.addEventListener('click', () => modalManager.close());

    const confirm = document.createElement('button');
    confirm.className = 'primary-action';
    confirm.type = 'button';
    confirm.textContent = t('sleep.confirm');
    confirm.addEventListener('click', () => transition.startSleep());

    actions.append(cancel, confirm);
    handle.body.append(list, actions);
  }

  return {
    open: openHousePanel,
  };
}

function lockedSlot(label: string): HTMLElement {
  const slot = document.createElement('div');
  slot.className = 'locked-upgrade-slot';
  slot.innerHTML = `${icon('lock')} <span>${label}</span>`;
  return slot;
}
