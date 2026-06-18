import Phaser from 'phaser';
import type { EventBus } from '../core/bus';
import type { Store } from '../core/store';
import type { CropId } from '../data/crops';
import type { GameState, Plot } from '../state/types';
import { farmLayout, hitTestFarmTarget, plotCenter, plotRect } from './coords';
import { palette } from './palette';
import { createFarmTextures, textureKeys } from './textures';

export type SceneTapDetail =
  | { kind: 'plot'; plotIndex: number; screenX: number; screenY: number }
  | { kind: 'house'; screenX: number; screenY: number }
  | { kind: 'pond'; screenX: number; screenY: number };

export type GuidanceHighlightDetail =
  | { kind: 'clear' }
  | { kind: 'plot'; plotIndices: number[] }
  | { kind: 'sceneObject'; target: 'house' | 'pond' };

export interface FarmSceneDeps {
  store: Store<GameState>;
  bus: EventBus;
}

export function createFarmSceneClass(deps: FarmSceneDeps): new () => FarmScene {
  return class RuntimeFarmScene extends FarmScene {
    constructor() {
      super(deps);
    }
  };
}

interface PlotView {
  base: Phaser.GameObjects.Image;
  crop: Phaser.GameObjects.Image;
  cropY: number;
  cropTween?: Phaser.Tweens.Tween;
  droplet: Phaser.GameObjects.Image;
  matureBadge: Phaser.GameObjects.Container;
}

export class FarmScene extends Phaser.Scene {
  private readonly store: Store<GameState>;
  private readonly bus: EventBus;
  private readonly plotViews: PlotView[] = [];
  private dirty = true;
  private unsubscribeStore: (() => void) | undefined;
  private eventUnsubscribers: Array<() => void> = [];
  private removeCanvasInput: (() => void) | undefined;
  private removeGuidanceHighlightListener: (() => void) | undefined;
  private guidanceHighlight: Phaser.GameObjects.Graphics | undefined;
  private guidanceHighlightTween: Phaser.Tweens.Tween | undefined;
  private lastCanvasPointerDownAt = 0;

  constructor({ store, bus }: FarmSceneDeps) {
    super('FarmScene');
    this.store = store;
    this.bus = bus;
  }

  create(): void {
    createFarmTextures(this);
    this.composeFarm();
    this.createPlotViews();
    this.createCanvasInput();
    this.createGuidanceHighlightListener();

    this.unsubscribeStore = this.store.subscribe(() => {
      this.dirty = true;
    });
    this.eventUnsubscribers = [
      this.bus.subscribe('WATERED', (event) => this.playWaterGlints(event.plot)),
      this.bus.subscribe('HARVESTED', (event) => this.playHarvestPop(event.plot, event.cropId)),
    ];
    this.events.once('shutdown', () => {
      this.unsubscribeStore?.();
      this.removeCanvasInput?.();
      this.removeGuidanceHighlightListener?.();
      this.clearGuidanceHighlight();
      for (const unsubscribe of this.eventUnsubscribers) {
        unsubscribe();
      }
      this.eventUnsubscribers = [];
    });
    this.dirty = true;
  }

  update(): void {
    if (!this.dirty) {
      return;
    }

    this.reconcilePlots(this.store.getState());
    this.dirty = false;
  }

  private composeFarm(): void {
    const { canvas, treeline, fence, path, pond, house } = farmLayout;
    this.add.rectangle(canvas.width / 2, canvas.height / 2, canvas.width, canvas.height, palette.grass);

    for (const blob of [
      { x: 150, y: 400, w: 120, h: 70 },
      { x: 360, y: 160, w: 95, h: 50 },
      { x: 720, y: 680, w: 150, h: 46 },
      { x: 1060, y: 360, w: 130, h: 60 },
      { x: 980, y: 126, w: 90, h: 44 },
    ]) {
      this.add.ellipse(blob.x, blob.y, blob.w, blob.h, palette.grassLight, 0.28);
    }

    this.add.rectangle(
      treeline.x + treeline.width / 2,
      treeline.y + treeline.height / 2,
      treeline.width,
      treeline.height,
      palette.grassDeep,
    );
    for (const x of [90, 220, 390, 540, 760, 1010, 1180]) {
      this.add.image(x, 46, textureKeys.tree).setScale(0.72).setAlpha(0.7);
    }

    this.drawFence();
    this.drawPaths(path.vertical, path.horizontal);

    this.add.image(house.footprint.x + 132, house.footprint.y + 108, textureKeys.house);

    for (const tree of farmLayout.trees) {
      this.add.image(tree.x, tree.y, textureKeys.tree);
    }
    for (const bush of farmLayout.bushes) {
      this.add.image(bush.x, bush.y, textureKeys.bush);
    }
    for (const flower of farmLayout.flowers) {
      this.add.image(flower.x, flower.y, textureKeys.flower);
    }

    this.add.image(farmLayout.mailbox.x, farmLayout.mailbox.y, textureKeys.mailbox);
    const pondImage = this.add.image(pond.cx, pond.cy, textureKeys.pond);
    if (!this.prefersReducedMotion()) {
      this.tweens.add({
        targets: pondImage,
        scaleX: 1.015,
        scaleY: 1.01,
        yoyo: true,
        repeat: -1,
        duration: 1800,
        ease: 'Sine.easeInOut',
      });
    }

    this.add.rectangle(canvas.width / 2, canvas.height + 6, canvas.width, 12, palette.grassDeep, 0.2);
    this.drawFenceRails(fence);
  }

  private createPlotViews(): void {
    for (let index = 0; index < 12; index += 1) {
      const rect = plotRect(index);
      const center = plotCenter(index);
      const base = this.add.image(center.x, center.y, textureKeys.plotEmpty);
      const cropY = rect.y + 56;
      const crop = this.add.image(center.x, cropY, textureKeys.sprout).setVisible(false);
      const droplet = this.add.image(rect.x + rect.width - 18, rect.y + 20, textureKeys.droplet).setVisible(false);
      const matureBadge = this.add.container(rect.x + rect.width - 20, rect.y + 20).setVisible(false);
      matureBadge.add(this.add.image(0, 0, textureKeys.matureBadge));
      matureBadge.add(
        this.add
          .text(0, 1, '!', {
            fontFamily: 'system-ui, sans-serif',
            fontSize: '20px',
            fontStyle: '700',
            color: '#3F3A33',
          })
          .setOrigin(0.5),
      );
      if (!this.prefersReducedMotion()) {
        this.tweens.add({
          targets: matureBadge,
          y: matureBadge.y - 5,
          duration: 760,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      this.plotViews.push({ base, crop, cropY, droplet, matureBadge });
    }
  }

  private createCanvasInput(): void {
    const canvas = this.game.canvas;
    const handleCanvasTap = (event: PointerEvent | MouseEvent) => {
      const target = hitTestFarmTarget(this.screenToCanvas(event.clientX, event.clientY));
      if (!target) {
        return;
      }

      event.preventDefault();
      this.clearGuidanceHighlight();
      this.emitSceneTap({ ...target, screenX: event.clientX, screenY: event.clientY });
    };
    const handlePointerDown = (event: PointerEvent) => {
      this.lastCanvasPointerDownAt = Date.now();
      handleCanvasTap(event);
    };
    const handleClick = (event: MouseEvent) => {
      if (Date.now() - this.lastCanvasPointerDownAt < 250) {
        return;
      }
      handleCanvasTap(event);
    };

    canvas.addEventListener('pointerdown', handlePointerDown, { passive: false });
    canvas.addEventListener('click', handleClick);
    this.removeCanvasInput = () => {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('click', handleClick);
    };
  }

  private reconcilePlots(state: GameState): void {
    state.plots.forEach((plot, index) => {
      const view = this.plotViews[index];
      view.base.setTexture(plotBaseTexture(plot));
      view.crop.setVisible(false);
      this.setCropBob(view, false);
      view.droplet.setVisible(false);
      view.matureBadge.setVisible(false);

      if (plot.status === 'planted' && plot.cropId) {
        view.crop
          .setTexture((plot.growthDays ?? 0) > 0 ? textureKeys.cropGrowing[plot.cropId] : textureKeys.sprout)
          .setVisible(true);
        view.droplet.setVisible(!plot.wateredToday);
      }

      if (plot.status === 'mature' && plot.cropId) {
        view.crop.setTexture(textureKeys.cropMature[plot.cropId]).setVisible(true);
        this.setCropBob(view, true);
        view.matureBadge.setVisible(true);
      }
    });
  }

  private setCropBob(view: PlotView, active: boolean): void {
    if (this.prefersReducedMotion()) {
      view.crop.y = view.cropY;
      return;
    }

    if (!active) {
      view.cropTween?.stop();
      view.cropTween?.remove();
      view.cropTween = undefined;
      view.crop.y = view.cropY;
      return;
    }

    if (view.cropTween) {
      return;
    }

    view.crop.y = view.cropY;
    view.cropTween = this.tweens.add({
      targets: view.crop,
      y: view.cropY - 5,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private playWaterGlints(plot: number): void {
    if (this.prefersReducedMotion()) {
      return;
    }

    const rect = plotRect(plot);
    for (const point of [
      { x: rect.x + 34, y: rect.y + 30, delay: 0 },
      { x: rect.x + 72, y: rect.y + 56, delay: 80 },
      { x: rect.x + 100, y: rect.y + 38, delay: 150 },
    ]) {
      const glint = this.add.image(point.x, point.y, textureKeys.waterGlint).setAlpha(0).setScale(0.6);
      this.tweens.add({
        targets: glint,
        alpha: 1,
        scale: 1.18,
        duration: 180,
        yoyo: true,
        delay: point.delay,
        onComplete: () => glint.destroy(),
      });
    }
  }

  private playHarvestPop(plot: number, cropId: CropId): void {
    const center = plotCenter(plot);
    const crop = this.add.image(center.x, center.y - 10, textureKeys.cropMature[cropId]).setScale(0.92);
    if (this.prefersReducedMotion()) {
      crop.destroy();
      return;
    }

    this.tweens.add({
      targets: crop,
      y: crop.y - 26,
      alpha: 0,
      scale: 1.24,
      duration: 520,
      ease: 'Back.easeOut',
      onComplete: () => crop.destroy(),
    });
  }

  private drawFence(): void {
    const { left, right, top, bottom, spacing } = farmLayout.fence;
    const g = this.add.graphics();
    g.lineStyle(7, palette.wood, 1);
    g.strokeLineShape(new Phaser.Geom.Line(left, top + 12, right, top + 12));
    g.strokeLineShape(new Phaser.Geom.Line(left, top + 30, right, top + 30));
    g.strokeLineShape(new Phaser.Geom.Line(left, top, left, bottom));
    g.strokeLineShape(new Phaser.Geom.Line(right, top, right, bottom));
    g.fillStyle(palette.woodDark, 1);
    for (let x = left; x <= right; x += spacing) {
      g.fillRoundedRect(x - 5, top - 10, 10, 48, 4);
    }
    for (let y = top; y <= bottom; y += spacing) {
      g.fillRoundedRect(left - 5, y - 8, 10, 36, 4);
      g.fillRoundedRect(right - 5, y - 8, 10, 36, 4);
    }
  }

  private drawFenceRails({ left, right, bottom }: typeof farmLayout.fence): void {
    const g = this.add.graphics();
    g.lineStyle(5, palette.wood, 0.5);
    g.strokeLineShape(new Phaser.Geom.Line(left, bottom, right, bottom));
  }

  private drawPaths(
    vertical: typeof farmLayout.path.vertical,
    horizontal: typeof farmLayout.path.horizontal,
  ): void {
    const g = this.add.graphics();
    g.fillStyle(palette.path, 1);
    g.fillRoundedRect(vertical.x, vertical.y, vertical.width, vertical.height, 24);
    g.fillRoundedRect(horizontal.x, horizontal.y, horizontal.width, horizontal.height, 26);
    g.fillStyle(palette.pathPebble, 0.58);
    for (const pebble of [
      [214, 368],
      [202, 452],
      [224, 548],
      [314, 654],
      [502, 646],
      [824, 668],
    ]) {
      this.add.ellipse(pebble[0], pebble[1], 12, 7, palette.pathPebble, 0.55);
    }
  }

  private screenToCanvas(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.game.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * farmLayout.canvas.width,
      y: ((clientY - rect.top) / rect.height) * farmLayout.canvas.height,
    };
  }

  private emitSceneTap(detail: SceneTapDetail): void {
    window.dispatchEvent(new CustomEvent<SceneTapDetail>('farm:scene-tap', { detail }));
  }

  private createGuidanceHighlightListener(): void {
    const handleHighlight = (event: Event) => {
      const detail = (event as CustomEvent<GuidanceHighlightDetail>).detail;
      this.renderGuidanceHighlight(detail);
    };

    window.addEventListener('farm:guidance-highlight', handleHighlight);
    this.removeGuidanceHighlightListener = () => {
      window.removeEventListener('farm:guidance-highlight', handleHighlight);
    };
  }

  private renderGuidanceHighlight(detail: GuidanceHighlightDetail | undefined): void {
    this.clearGuidanceHighlight();
    if (!detail || detail.kind === 'clear') {
      return;
    }

    const highlight = this.add.graphics().setDepth(50);
    highlight.lineStyle(6, palette.accent, 0.95);
    highlight.fillStyle(palette.accent, 0.08);

    if (detail.kind === 'plot') {
      for (const plotIndex of detail.plotIndices) {
        const rect = plotRect(plotIndex);
        highlight.fillRoundedRect(rect.x - 8, rect.y - 8, rect.width + 16, rect.height + 16, 14);
        highlight.strokeRoundedRect(rect.x - 8, rect.y - 8, rect.width + 16, rect.height + 16, 14);
      }
    }

    if (detail.kind === 'sceneObject' && detail.target === 'house') {
      const rect = farmLayout.house.footprint;
      highlight.fillRoundedRect(rect.x - 10, rect.y - 10, rect.width + 20, rect.height + 20, 20);
      highlight.strokeRoundedRect(rect.x - 10, rect.y - 10, rect.width + 20, rect.height + 20, 20);
    }

    if (detail.kind === 'sceneObject' && detail.target === 'pond') {
      const { cx, cy, rx, ry } = farmLayout.pond;
      highlight.fillEllipse(cx, cy, rx * 2 + 28, ry * 2 + 28);
      highlight.strokeEllipse(cx, cy, rx * 2 + 28, ry * 2 + 28);
    }

    this.guidanceHighlight = highlight;
    if (!this.prefersReducedMotion()) {
      this.guidanceHighlightTween = this.tweens.add({
        targets: highlight,
        alpha: 0.45,
        yoyo: true,
        repeat: -1,
        duration: 620,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private clearGuidanceHighlight(): void {
    this.guidanceHighlightTween?.stop();
    this.guidanceHighlightTween?.remove();
    this.guidanceHighlightTween = undefined;
    this.guidanceHighlight?.destroy();
    this.guidanceHighlight = undefined;
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }
}

function plotBaseTexture(plot: Plot): string {
  if (plot.status === 'locked') {
    return textureKeys.plotLocked;
  }
  if (plot.status === 'empty') {
    return textureKeys.plotEmpty;
  }
  if (plot.status === 'planted' && plot.wateredToday) {
    return textureKeys.plotWatered;
  }
  return textureKeys.plotTilled;
}
