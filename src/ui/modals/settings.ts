import { t } from '../../data/strings';
import type { Action } from '../../systems/rootReducer';
import type { ModalManager } from '../modalManager';

export interface SettingsModalOptions {
  modalManager: ModalManager;
  dispatch: (action: Action) => unknown;
}

export interface SettingsCopy {
  title: string;
  reset: string;
  resetConfirm: string;
  confirmReset: string;
  cancelReset: string;
  storageNote: string;
  version: string;
}

export function getSettingsCopy(): SettingsCopy {
  return {
    title: t('settings.title'),
    reset: t('settings.reset'),
    resetConfirm: t('settings.resetConfirm'),
    confirmReset: t('settings.confirmReset'),
    cancelReset: t('settings.cancelReset'),
    storageNote: t('settings.storageNote'),
    version: t('settings.version'),
  };
}

export function openSettingsModal({ modalManager, dispatch }: SettingsModalOptions): void {
  const copy = getSettingsCopy();
  const handle = modalManager.open({ title: copy.title, className: 'settings-modal' });
  let confirmingReset = false;

  function render(): void {
    handle.body.innerHTML = '';

    const resetRow = document.createElement('section');
    resetRow.className = 'settings-row';

    const resetButton = document.createElement('button');
    resetButton.className = 'secondary-action danger-outline settings-reset-button';
    resetButton.type = 'button';
    resetButton.textContent = copy.reset;
    resetButton.addEventListener('click', () => {
      confirmingReset = true;
      render();
    });

    resetRow.append(resetButton);
    handle.body.append(resetRow);

    if (confirmingReset) {
      const confirmPanel = document.createElement('section');
      confirmPanel.className = 'settings-confirm';

      const message = document.createElement('p');
      message.textContent = copy.resetConfirm;

      const actions = document.createElement('div');
      actions.className = 'modal-actions';

      const confirm = document.createElement('button');
      confirm.className = 'primary-action danger-action';
      confirm.type = 'button';
      confirm.textContent = copy.confirmReset;
      confirm.addEventListener('click', () => {
        dispatch({ type: 'RESET_SAVE', now: Date.now() });
        handle.close();
      });

      const cancel = document.createElement('button');
      cancel.className = 'secondary-action';
      cancel.type = 'button';
      cancel.textContent = copy.cancelReset;
      cancel.addEventListener('click', () => {
        confirmingReset = false;
        render();
      });

      actions.append(confirm, cancel);
      confirmPanel.append(message, actions);
      handle.body.append(confirmPanel);
    }

    const storageNote = document.createElement('p');
    storageNote.className = 'settings-note';
    storageNote.textContent = copy.storageNote;

    const version = document.createElement('p');
    version.className = 'settings-version';
    version.textContent = copy.version;

    handle.body.append(storageNote, version);
  }

  render();
}
