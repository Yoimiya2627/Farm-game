import type { Store } from '../core/store';
import { crops, type CropId } from '../data/crops';
import { cropById } from '../data/crops';
import { seedOf } from '../data/items';
import { plotUnlockPrices } from '../data/balance';
import { t, type StringKey } from '../data/strings';
import type { SceneTapDetail } from '../game/FarmScene';
import type { GameState } from '../state/types';
import type { Action } from '../systems/rootReducer';
import { icon } from './icons';

export type PlotMenuAction =
  | { kind: 'till'; label: string; plot: number }
  | { kind: 'plant'; label: string; plot: number; cropId: CropId; owned: number }
  | { kind: 'water'; label: string; plot: number }
  | { kind: 'harvest'; label: string; plot: number }
  | { kind: 'unlock'; label: string; plot: number; price: number };

export interface PlotMenuModel {
  plot: number;
  statusLine?: string;
  actions: PlotMenuAction[];
}

export interface PlotPopoverController {
  close(): void;
}

export function getPlotMenuModel(state: GameState, plot: number): PlotMenuModel {
  const target = state.plots[plot];
  if (!target) {
    return { plot, actions: [] };
  }

  if (target.status === 'empty') {
    return { plot, actions: [{ kind: 'till', label: t('action.till'), plot }] };
  }

  if (target.status === 'tilled') {
    const plantActions = crops
      .map((crop) => {
        const owned = state.inventory[seedOf(crop.id)] ?? 0;
        return owned > 0
          ? {
              kind: 'plant' as const,
              label: `${t('action.plant')} · ${t(crop.nameKey as StringKey)} ×${owned}`,
              plot,
              cropId: crop.id,
              owned,
            }
          : undefined;
      })
      .filter((action): action is Extract<PlotMenuAction, { kind: 'plant' }> => action !== undefined);

    return {
      plot,
      statusLine: plantActions.length === 0 ? t('plot.buySeeds') : undefined,
      actions: plantActions,
    };
  }

  if (target.status === 'planted') {
    if (target.wateredToday) {
      return { plot, statusLine: t('plot.watered'), actions: [] };
    }
    return { plot, actions: [{ kind: 'water', label: t('action.water'), plot }] };
  }

  if (target.status === 'mature') {
    const cropName = target.cropId ? t(cropById[target.cropId].nameKey as StringKey) : '';
    return {
      plot,
      actions: [{ kind: 'harvest', label: `${t('action.harvest')} ${cropName}`.trim(), plot }],
    };
  }

  const price = plotUnlockPrices[plot as keyof typeof plotUnlockPrices];
  return {
    plot,
    actions:
      price === undefined
        ? []
        : [{ kind: 'unlock', label: t('plot.unlock', { price }), plot, price }],
  };
}

export function mountPlotPopover(
  root: HTMLElement,
  store: Store<GameState>,
  dispatch: (action: Action) => unknown,
  shouldIgnoreSceneTap: () => boolean = () => false,
): PlotPopoverController {
  let popover: HTMLElement | undefined;
  let activePlot: number | undefined;

  window.addEventListener('farm:scene-tap', (event) => {
    if (shouldIgnoreSceneTap()) {
      return;
    }

    const detail = (event as CustomEvent<SceneTapDetail>).detail;
    if (detail.kind !== 'plot') {
      close();
      return;
    }

    activePlot = detail.plotIndex;
    render(detail.screenX, detail.screenY);
  });

  window.addEventListener('pointerdown', (event) => {
    if (popover && !popover.contains(event.target as Node)) {
      close();
    }
  });
  window.addEventListener('resize', close);
  window.addEventListener('orientationchange', close);

  store.subscribe(() => {
    if (activePlot !== undefined && popover) {
      const rect = popover.getBoundingClientRect();
      render(rect.left, rect.top);
    }
  });

  function render(screenX: number, screenY: number): void {
    if (activePlot === undefined) {
      return;
    }
    const plot = activePlot;
    const model = getPlotMenuModel(store.getState(), plot);
    popover?.remove();
    popover = document.createElement('div');
    popover.className = 'plot-popover';
    popover.innerHTML = [
      `<div class="popover-title">#${plot + 1}</div>`,
      model.statusLine ? `<div class="popover-status">${model.statusLine}</div>` : '',
      ...model.actions.map(renderActionButton),
    ].join('');
    root.append(popover);
    positionPopover(popover, screenX + 12, screenY - 8);

    for (const button of popover.querySelectorAll<HTMLButtonElement>('[data-action-kind]')) {
      button.addEventListener('click', () => {
        const action = actionFromButton(button, plot);
        if (!action) {
          close();
          return;
        }
        const current = getPlotMenuModel(store.getState(), plot);
        const stillValid = current.actions.some(
          (entry) =>
            entry.kind === button.dataset.actionKind &&
            ('cropId' in entry ? entry.cropId === button.dataset.cropId : true),
        );
        if (stillValid) {
          dispatch(action);
        }
        close();
      });
    }
  }

  function close(): void {
    popover?.remove();
    popover = undefined;
    activePlot = undefined;
  }

  return { close };
}

function renderActionButton(action: PlotMenuAction): string {
  const cropData = action.kind === 'plant' ? ` data-crop-id="${action.cropId}"` : '';
  return `<button class="popover-action" type="button" data-action-kind="${action.kind}"${cropData}>
    ${icon(iconForAction(action.kind))}
    <span>${action.label}</span>
  </button>`;
}

function actionFromButton(button: HTMLButtonElement, plot: number | undefined): Action | undefined {
  if (plot === undefined) {
    return undefined;
  }

  const kind = button.dataset.actionKind;
  switch (kind) {
    case 'till':
      return { type: 'TILL', plot };
    case 'water':
      return { type: 'WATER', plot };
    case 'harvest':
      return { type: 'HARVEST', plot };
    case 'unlock':
      return { type: 'UNLOCK_PLOT', plot };
    case 'plant': {
      const cropId = button.dataset.cropId as CropId | undefined;
      return cropId ? { type: 'PLANT', plot, cropId } : undefined;
    }
    default:
      return undefined;
  }
}

function iconForAction(kind: PlotMenuAction['kind']): Parameters<typeof icon>[0] {
  switch (kind) {
    case 'till':
      return 'hoe';
    case 'plant':
      return 'seed';
    case 'water':
      return 'water';
    case 'harvest':
      return 'harvest';
    case 'unlock':
      return 'lock';
  }
}

function positionPopover(popover: HTMLElement, x: number, y: number): void {
  popover.style.left = `${x}px`;
  popover.style.top = `${y}px`;
  const rect = popover.getBoundingClientRect();
  const clampedX = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
  const clampedY = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
  popover.style.left = `${clampedX}px`;
  popover.style.top = `${clampedY}px`;
}
