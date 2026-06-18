import { t } from '../../data/strings';
import type { Store } from '../../core/store';
import type { StorageResult } from '../../state/save';
import type { GameState } from '../../state/types';
import type { Action } from '../../systems/rootReducer';
import type { ModalManager } from '../modalManager';

export interface SaveControls {
  isAutosavePaused(): boolean;
  setAutosavePaused(paused: boolean): void;
  saveNow(): StorageResult;
}

export interface SettingsModalOptions {
  modalManager: ModalManager;
  store: Store<GameState>;
  dispatch: (action: Action) => unknown;
  saveControls?: SaveControls;
}

export interface SettingsCopy {
  title: string;
  sound: string;
  soundOn: string;
  soundOff: string;
  reset: string;
  saveManagement: string;
  saveNow: string;
  saveNowDone: string;
  autosave: string;
  autosaveNote: string;
  resetConfirm: string;
  confirmReset: string;
  cancelReset: string;
  storageNote: string;
  version: string;
}

export function getSettingsCopy(): SettingsCopy {
  return {
    title: t('settings.title'),
    sound: t('settings.sound'),
    soundOn: t('settings.soundOn'),
    soundOff: t('settings.soundOff'),
    reset: t('settings.reset'),
    saveManagement: t('settings.saveManagement'),
    saveNow: t('settings.saveNow'),
    saveNowDone: t('settings.saveNowDone'),
    autosave: t('settings.autosave'),
    autosaveNote: t('settings.autosaveNote'),
    resetConfirm: t('settings.resetConfirm'),
    confirmReset: t('settings.confirmReset'),
    cancelReset: t('settings.cancelReset'),
    storageNote: t('settings.storageNote'),
    version: t('settings.version'),
  };
}

export interface SaveManagementViewModel {
  title: string;
  versionLine: string;
  autosaveLabel: string;
  autosaveStatus: string;
  autosaveLine: string;
  autosaveToggle: string;
  saveNow: string;
  note: string;
}

export function getSaveManagementViewModel(
  state: GameState,
  autosavePaused: boolean,
): SaveManagementViewModel {
  const autosaveLabel = t('settings.autosave');
  const autosaveStatus = t(autosavePaused ? 'settings.autosavePaused' : 'settings.autosaveOn');

  return {
    title: t('settings.saveManagement'),
    versionLine: t('settings.saveVersion', { version: state.version }),
    autosaveLabel,
    autosaveStatus,
    autosaveLine: `${autosaveLabel}：${autosaveStatus}`,
    autosaveToggle: t(autosavePaused ? 'settings.resumeAutosave' : 'settings.pauseAutosave'),
    saveNow: t('settings.saveNow'),
    note: t('settings.autosaveNote'),
  };
}

export function openSettingsModal({
  modalManager,
  store,
  dispatch,
  saveControls,
}: SettingsModalOptions): void {
  const copy = getSettingsCopy();
  const handle = modalManager.open({ title: copy.title, className: 'settings-modal' });
  let confirmingReset = false;
  let saveMessage = '';

  function render(): void {
    handle.body.innerHTML = '';

    const soundRow = document.createElement('section');
    soundRow.className = 'settings-row settings-sound-row';

    const soundLabel = document.createElement('span');
    soundLabel.className = 'settings-label';
    soundLabel.textContent = copy.sound;

    const soundButton = document.createElement('button');
    soundButton.className = 'secondary-action settings-sound-toggle';
    soundButton.type = 'button';
    soundButton.setAttribute('aria-pressed', String(store.getState().settings.sound));
    soundButton.textContent = store.getState().settings.sound ? copy.soundOn : copy.soundOff;
    soundButton.addEventListener('click', () => {
      dispatch({ type: 'SET_SOUND', enabled: !store.getState().settings.sound });
      render();
    });

    soundRow.append(soundLabel, soundButton);
    handle.body.append(soundRow);

    const saveModel = getSaveManagementViewModel(
      store.getState(),
      saveControls?.isAutosavePaused() ?? false,
    );
    const saveSection = document.createElement('section');
    saveSection.className = 'settings-save-section';

    const saveTitle = document.createElement('h3');
    saveTitle.className = 'settings-section-title';
    saveTitle.textContent = saveModel.title;

    const saveMeta = document.createElement('div');
    saveMeta.className = 'settings-save-meta';

    const saveVersion = document.createElement('span');
    saveVersion.textContent = saveModel.versionLine;
    const autosaveStatus = document.createElement('span');
    autosaveStatus.textContent = saveModel.autosaveLine;
    saveMeta.append(saveVersion, autosaveStatus);

    const saveActions = document.createElement('div');
    saveActions.className = 'settings-save-actions';

    const saveNowButton = document.createElement('button');
    saveNowButton.className = 'secondary-action settings-save-now';
    saveNowButton.type = 'button';
    saveNowButton.textContent = saveModel.saveNow;
    saveNowButton.disabled = saveControls === undefined;
    saveNowButton.addEventListener('click', () => {
      const result = saveControls?.saveNow();
      saveMessage = result?.ok ? copy.saveNowDone : t('save.fail');
      render();
    });

    const autosaveToggle = document.createElement('button');
    autosaveToggle.className = 'secondary-action settings-autosave-toggle';
    autosaveToggle.type = 'button';
    autosaveToggle.disabled = saveControls === undefined;
    autosaveToggle.setAttribute('aria-pressed', String(!(saveControls?.isAutosavePaused() ?? false)));
    autosaveToggle.textContent = saveModel.autosaveToggle;
    autosaveToggle.addEventListener('click', () => {
      if (!saveControls) {
        return;
      }
      saveControls.setAutosavePaused(!saveControls.isAutosavePaused());
      saveMessage = '';
      render();
    });

    saveActions.append(saveNowButton, autosaveToggle);

    const resetButton = document.createElement('button');
    resetButton.className = 'secondary-action danger-outline settings-reset-button';
    resetButton.type = 'button';
    resetButton.textContent = copy.reset;
    resetButton.addEventListener('click', () => {
      confirmingReset = true;
      render();
    });

    const saveNote = document.createElement('p');
    saveNote.className = 'settings-save-note';
    saveNote.textContent = saveMessage || saveModel.note;

    saveSection.append(saveTitle, saveMeta, saveActions, resetButton, saveNote);
    handle.body.append(saveSection);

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
