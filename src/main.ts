import './ui/styles/global.css';
import Phaser from 'phaser';
import { createAutosaveController } from './core/autosave';
import { createBus } from './core/bus';
import { createDispatcher } from './core/dispatch';
import { mulberry32 } from './core/rng';
import { createStore, type Store } from './core/store';
import { t } from './data/strings';
import { createFarmSceneClass } from './game/FarmScene';
import { farmLayout } from './game/coords';
import { palette } from './game/palette';
import { hasInvalidStoredSave, load } from './state/save';
import type { GameState } from './state/types';
import type { Action } from './systems/rootReducer';
import { mountHud } from './ui/hud';
import { createModalManager } from './ui/modalManager';
import { mountUiEffects } from './ui/effects';
import { mountFishingModal } from './ui/modals/fishing';
import { mountHouseModal } from './ui/modals/house';
import { openInventoryModal } from './ui/modals/inventory';
import { openSettingsModal } from './ui/modals/settings';
import { openShopModal } from './ui/modals/shop';
import { openTasksModal } from './ui/modals/tasks';
import { mountAudioFeedback } from './ui/audio';
import { mountPlotPopover } from './ui/popover';
import { mountPortraitFallback } from './ui/portrait';
import { mountToasts } from './ui/toasts';
import { mountDayTransition } from './ui/transition';

const gameRoot = document.querySelector<HTMLDivElement>('#game-root');
const uiRoot = document.querySelector<HTMLDivElement>('#ui-root');

if (gameRoot) {
  gameRoot.classList.add('boot-surface');
}

const now = Date.now();
const loaded = load(window.localStorage, now);
const store = createStore(loaded.state);
const bus = createBus();
const rng = mulberry32(now);
const autosaveController = createAutosaveController({
  storage: window.localStorage,
  bus,
  getState: () => store.getState(),
  failureAlreadyReported: loaded.recovered === 'storage-failed',
});
const dispatch = createDispatcher({
  store,
  bus,
  rng,
  scheduleAutosave: autosaveController.schedule,
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && !hasInvalidStoredSave(window.localStorage)) {
    autosaveController.saveNow();
  }
});

const FarmSceneClass = createFarmSceneClass({ store, bus });

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game-root',
  width: farmLayout.canvas.width,
  height: farmLayout.canvas.height,
  backgroundColor: palette.grassDeep,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [FarmSceneClass],
});

if (uiRoot) {
  mountPortraitFallback(uiRoot);
  mountUiEffects(uiRoot, bus);
  mountAudioFeedback({ bus, getSoundEnabled: () => store.getState().settings.sound });
  const toastApi = mountToasts(uiRoot, bus);
  if (loaded.recovered === 'corrupt-reset') {
    toastApi.show(t('save.corrupt'));
  }
  if (loaded.recovered === 'storage-failed') {
    toastApi.show(t('save.fail'));
  }
  const modalManager = createModalManager(uiRoot);
  const openShop = () => openShopModal({ store, modalManager, dispatch });
  let closePopovers: () => void = () => undefined;
  const transition = mountDayTransition(uiRoot, {
    store,
    dispatch,
    closeOverlays: () => {
      modalManager.close();
      closePopovers();
    },
  });
  const popover = mountPlotPopover(uiRoot, store, dispatch, () => transition.isLocked(), openShop);
  closePopovers = popover.close;
  mountHud(uiRoot, store, (panel) => {
    if (transition.isLocked()) {
      return;
    }
    closePopovers();
    if (panel === 'shop') {
      openShop();
    }
    if (panel === 'inventory') {
      openInventoryModal({ store, modalManager });
    }
    if (panel === 'tasks') {
      openTasksModal({ store, modalManager });
    }
    if (panel === 'settings') {
      openSettingsModal({ store, modalManager, dispatch });
    }
  });
  mountHouseModal({ store, modalManager, transition, closePopovers });
  mountFishingModal({ store, modalManager, dispatch, rng, transition, closePopovers });
}

if (import.meta.env.DEV) {
  window.__dispatch = dispatch;
  window.__farmStore = store;
}

declare global {
  interface Window {
    __dispatch?: (action: Action) => unknown;
    __farmStore?: Store<GameState>;
  }
}
