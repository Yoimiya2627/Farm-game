import './ui/styles/global.css';
import Phaser from 'phaser';
import { createBus } from './core/bus';
import { createDispatcher } from './core/dispatch';
import { mulberry32 } from './core/rng';
import { createStore, type Store } from './core/store';
import { FarmScene } from './game/FarmScene';
import { farmLayout } from './game/coords';
import { palette } from './game/palette';
import { load } from './state/save';
import type { GameState } from './state/types';
import type { Action } from './systems/rootReducer';
import { mountHud } from './ui/hud';
import { createModalManager } from './ui/modalManager';
import { mountFishingModal } from './ui/modals/fishing';
import { mountHouseModal } from './ui/modals/house';
import { openInventoryModal } from './ui/modals/inventory';
import { openShopModal } from './ui/modals/shop';
import { openTasksModal } from './ui/modals/tasks';
import { mountPlotPopover } from './ui/popover';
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
const dispatch = createDispatcher({
  store,
  bus,
  rng,
});

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  width: farmLayout.canvas.width,
  height: farmLayout.canvas.height,
  backgroundColor: palette.grassDeep,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [new FarmScene({ store })],
});

if (uiRoot) {
  mountToasts(uiRoot, bus);
  const modalManager = createModalManager(uiRoot);
  let closePopovers: () => void = () => undefined;
  const transition = mountDayTransition(uiRoot, {
    store,
    dispatch,
    closeOverlays: () => {
      modalManager.close();
      closePopovers();
    },
  });
  const popover = mountPlotPopover(uiRoot, store, dispatch, () => transition.isLocked());
  closePopovers = popover.close;
  mountHud(uiRoot, store, (panel) => {
    if (transition.isLocked()) {
      return;
    }
    closePopovers();
    if (panel === 'shop') {
      openShopModal({ store, modalManager, dispatch });
    }
    if (panel === 'inventory') {
      openInventoryModal({ store, modalManager });
    }
    if (panel === 'tasks') {
      openTasksModal({ store, modalManager });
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
