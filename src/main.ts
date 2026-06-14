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
import { mountGuidance } from './ui/guidance';
import { mountHud, type HudPanelId } from './ui/hud';
import { createModalManager } from './ui/modalManager';
import { mountUiEffects } from './ui/effects';
import { mountFishingModal } from './ui/modals/fishing';
import { mountHouseModal } from './ui/modals/house';
import { openInventoryModal } from './ui/modals/inventory';
import { openSettingsModal } from './ui/modals/settings';
import { openShopModal, type ShopTab } from './ui/modals/shop';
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
  if (
    document.visibilityState === 'hidden' &&
    !autosaveController.isPaused() &&
    !hasInvalidStoredSave(window.localStorage)
  ) {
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
  const openShop = (initialTab: ShopTab = 'buy') =>
    openShopModal({ store, modalManager, dispatch, initialTab });
  let closePopovers: () => void = () => undefined;
  const transition = mountDayTransition(uiRoot, {
    store,
    dispatch,
    closeOverlays: () => {
      modalManager.close();
      closePopovers();
    },
  });
  const popover = mountPlotPopover(uiRoot, store, dispatch, () => transition.isLocked(), () => openShop('buy'));
  closePopovers = popover.close;
  const openHudPanel = (panel: HudPanelId) => {
    if (transition.isLocked()) {
      return;
    }
    closePopovers();
    if (panel === 'shop') {
      openShop('buy');
    }
    if (panel === 'inventory') {
      openInventoryModal({ store, modalManager });
    }
    if (panel === 'tasks') {
      openTasksModal({ store, modalManager });
    }
    if (panel === 'settings') {
      openSettingsModal({
        store,
        modalManager,
        dispatch,
        saveControls: {
          isAutosavePaused: autosaveController.isPaused,
          setAutosavePaused: autosaveController.setPaused,
          saveNow: () => autosaveController.saveNow(store.getState()),
        },
      });
    }
  };
  mountHud(uiRoot, store, openHudPanel);
  const houseModal = mountHouseModal({ store, modalManager, transition, closePopovers });
  const fishingModal = mountFishingModal({ store, modalManager, dispatch, rng, transition, closePopovers });
  mountGuidance(uiRoot, {
    store,
    dispatch,
    modalManager,
    openShop,
    openHouse: houseModal.open,
    openTasks: () => openTasksModal({ store, modalManager }),
    openFishing: fishingModal.open,
    openInventory: () => openInventoryModal({ store, modalManager }),
    closePopovers,
    isLocked: () => transition.isLocked(),
  });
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
