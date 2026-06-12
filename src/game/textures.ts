import Phaser from 'phaser';
import { crops, type CropId } from '../data/crops';
import { farmLayout } from './coords';
import { palette } from './palette';

export const textureKeys = {
  plotEmpty: 'plot-empty',
  plotTilled: 'plot-tilled',
  plotWatered: 'plot-watered',
  plotLocked: 'plot-locked',
  sprout: 'crop-sprout',
  house: 'farm-house',
  pond: 'farm-pond',
  tree: 'farm-tree',
  bush: 'farm-bush',
  flower: 'farm-flower',
  mailbox: 'farm-mailbox',
  droplet: 'badge-droplet',
  matureBadge: 'badge-mature',
  waterGlint: 'effect-water-glint',
  cropGrowing: Object.fromEntries(crops.map((crop) => [crop.id, `crop-${crop.id}-growing`])) as Record<
    CropId,
    string
  >,
  cropMature: Object.fromEntries(crops.map((crop) => [crop.id, `crop-${crop.id}-mature`])) as Record<
    CropId,
    string
  >,
} as const;

export function createFarmTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(textureKeys.plotEmpty)) {
    return;
  }

  createPlotTextures(scene);
  createCropTextures(scene);
  createSceneObjectTextures(scene);
  createBadgeTextures(scene);
}

function createPlotTextures(scene: Phaser.Scene): void {
  const { cellWidth, cellHeight } = farmLayout.grid;
  const g = scene.add.graphics();

  drawPlotBase(g, palette.soil);
  drawGrassTufts(g);
  g.generateTexture(textureKeys.plotEmpty, cellWidth, cellHeight);
  g.clear();

  drawPlotBase(g, palette.soilTilled);
  drawFurrows(g);
  g.generateTexture(textureKeys.plotTilled, cellWidth, cellHeight);
  g.clear();

  drawPlotBase(g, palette.soilWet);
  drawFurrows(g);
  g.fillStyle(palette.white, 0.35);
  g.fillCircle(36, 30, 3);
  g.fillCircle(74, 56, 2);
  g.fillCircle(98, 36, 2);
  g.generateTexture(textureKeys.plotWatered, cellWidth, cellHeight);
  g.clear();

  drawPlotBase(g, palette.soilFurrow);
  g.fillStyle(palette.wood, 1);
  g.fillRoundedRect(42, 32, 44, 34, 6);
  g.fillStyle(palette.woodDark, 1);
  g.fillRect(60, 58, 8, 24);
  g.lineStyle(4, palette.inkSoft, 1);
  g.strokeRoundedRect(54, 40, 20, 20, 8);
  g.fillStyle(palette.inkSoft, 1);
  g.fillCircle(64, 53, 4);
  g.generateTexture(textureKeys.plotLocked, cellWidth, cellHeight);
  g.destroy();
}

function createCropTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  g.fillStyle(palette.soilFurrow, 1);
  g.fillEllipse(32, 46, 32, 10);
  g.fillStyle(palette.leaf, 1);
  g.fillEllipse(24, 30, 14, 28);
  g.fillEllipse(40, 30, 14, 28);
  g.fillStyle(palette.leafDeep, 1);
  g.fillEllipse(32, 24, 12, 26);
  g.generateTexture(textureKeys.sprout, 64, 64);
  g.clear();

  for (const crop of crops) {
    drawCrop(g, crop.id, false);
    g.generateTexture(textureKeys.cropGrowing[crop.id], 64, 64);
    g.clear();

    drawCrop(g, crop.id, true);
    g.generateTexture(textureKeys.cropMature[crop.id], 64, 64);
    g.clear();
  }

  g.destroy();
}

function createSceneObjectTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  g.fillStyle(0x000000, 0.16);
  g.fillEllipse(130, 208, 210, 20);
  g.fillStyle(palette.wall, 1);
  g.fillRoundedRect(38, 86, 220, 116, 10);
  g.fillStyle(palette.roof, 1);
  g.fillTriangle(24, 100, 148, 18, 272, 100);
  g.fillStyle(palette.woodDark, 1);
  g.fillRoundedRect(126, 136, 44, 66, 18);
  g.fillStyle(palette.water, 1);
  g.fillRect(70, 122, 48, 38);
  g.lineStyle(4, palette.wall, 1);
  g.strokeRect(70, 122, 48, 38);
  g.lineStyle(3, palette.woodDark, 1);
  g.strokeLineShape(new Phaser.Geom.Line(94, 122, 94, 160));
  g.strokeLineShape(new Phaser.Geom.Line(70, 141, 118, 141));
  g.fillStyle(palette.woodDark, 1);
  g.fillRect(205, 42, 22, 42);
  g.generateTexture(textureKeys.house, 296, 224);
  g.clear();

  g.fillStyle(palette.waterDeep, 1);
  g.fillEllipse(130, 96, 240, 160);
  g.fillStyle(palette.water, 1);
  g.fillEllipse(130, 88, 228, 144);
  g.lineStyle(3, palette.white, 0.35);
  g.strokeEllipse(92, 76, 58, 26);
  g.strokeEllipse(164, 112, 72, 30);
  g.fillStyle(palette.leaf, 1);
  g.fillEllipse(92, 108, 34, 18);
  g.fillEllipse(166, 72, 30, 16);
  g.generateTexture(textureKeys.pond, 260, 180);
  g.clear();

  g.fillStyle(0x000000, 0.14);
  g.fillEllipse(32, 72, 50, 10);
  g.fillStyle(palette.woodDark, 1);
  g.fillRoundedRect(26, 36, 12, 34, 4);
  g.fillStyle(palette.leafDeep, 1);
  g.fillCircle(24, 34, 22);
  g.fillStyle(palette.leaf, 1);
  g.fillCircle(42, 30, 24);
  g.fillCircle(32, 16, 22);
  g.generateTexture(textureKeys.tree, 72, 80);
  g.clear();

  g.fillStyle(0x000000, 0.1);
  g.fillEllipse(36, 46, 58, 10);
  g.fillStyle(palette.leafDeep, 1);
  g.fillCircle(24, 30, 18);
  g.fillStyle(palette.leaf, 1);
  g.fillCircle(40, 26, 20);
  g.fillCircle(52, 36, 16);
  g.generateTexture(textureKeys.bush, 74, 54);
  g.clear();

  g.lineStyle(3, palette.leaf, 1);
  g.strokeLineShape(new Phaser.Geom.Line(16, 30, 16, 12));
  g.fillStyle(palette.accent, 1);
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * Math.PI * 2;
    g.fillCircle(16 + Math.cos(angle) * 7, 10 + Math.sin(angle) * 7, 4);
  }
  g.fillStyle(palette.wall, 1);
  g.fillCircle(16, 10, 3);
  g.generateTexture(textureKeys.flower, 32, 36);
  g.clear();

  g.fillStyle(palette.woodDark, 1);
  g.fillRoundedRect(14, 20, 8, 40, 3);
  g.fillStyle(palette.roof, 1);
  g.fillRoundedRect(8, 8, 36, 24, 6);
  g.fillStyle(palette.wall, 1);
  g.fillRect(12, 14, 22, 4);
  g.generateTexture(textureKeys.mailbox, 54, 64);
  g.destroy();
}

function createBadgeTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  g.fillStyle(palette.water, 1);
  g.fillCircle(12, 15, 8);
  g.fillTriangle(12, 1, 5, 14, 19, 14);
  g.generateTexture(textureKeys.droplet, 24, 28);
  g.clear();

  g.fillStyle(palette.accent, 1);
  g.fillCircle(15, 15, 15);
  g.lineStyle(3, palette.matureGlow, 0.9);
  g.strokeCircle(15, 15, 13);
  g.generateTexture(textureKeys.matureBadge, 30, 30);
  g.clear();

  g.lineStyle(3, palette.white, 0.8);
  g.strokeLineShape(new Phaser.Geom.Line(8, 0, 8, 16));
  g.strokeLineShape(new Phaser.Geom.Line(0, 8, 16, 8));
  g.lineStyle(2, palette.water, 0.72);
  g.strokeCircle(8, 8, 5);
  g.generateTexture(textureKeys.waterGlint, 16, 16);
  g.destroy();
}

function drawPlotBase(g: Phaser.GameObjects.Graphics, color: number): void {
  const { cellWidth, cellHeight } = farmLayout.grid;
  g.fillStyle(color, 1);
  g.fillRoundedRect(0, 0, cellWidth, cellHeight, 14);
  g.lineStyle(2, palette.soilFurrow, 0.22);
  g.strokeRoundedRect(2, 2, cellWidth - 4, cellHeight - 4, 14);
}

function drawFurrows(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(palette.soilFurrow, 0.34);
  g.fillRoundedRect(14, 26, 100, 10, 5);
  g.fillRoundedRect(14, 52, 100, 10, 5);
  g.fillRoundedRect(14, 78, 100, 10, 5);
}

function drawGrassTufts(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(2, palette.leaf, 1);
  for (const tuft of [
    [16, 92],
    [104, 18],
    [112, 92],
    [24, 18],
  ]) {
    const [x, y] = tuft;
    g.strokeLineShape(new Phaser.Geom.Line(x, y, x - 4, y - 8));
    g.strokeLineShape(new Phaser.Geom.Line(x, y, x, y - 10));
    g.strokeLineShape(new Phaser.Geom.Line(x, y, x + 5, y - 8));
  }
}

function drawCrop(g: Phaser.GameObjects.Graphics, cropId: CropId, mature: boolean): void {
  if (mature) {
    g.fillStyle(palette.matureGlow, 0.35);
    g.fillCircle(32, 34, 28);
  }

  if (cropId === 'radish') {
    g.fillStyle(palette.leaf, 1);
    g.fillEllipse(22, 22, 12, 28);
    g.fillEllipse(40, 22, 12, 28);
    g.fillStyle(palette.leafDeep, 1);
    g.fillEllipse(32, 18, 12, 26);
    if (mature) {
      g.fillStyle(palette.wall, 1);
      g.fillEllipse(32, 44, 22, 28);
    }
    return;
  }

  if (cropId === 'wheat') {
    g.lineStyle(4, palette.accent, 1);
    for (const x of [24, 32, 40]) {
      g.strokeLineShape(new Phaser.Geom.Line(x, 54, x, mature ? 12 : 26));
      if (mature) {
        g.fillStyle(palette.accent, 1);
        g.fillEllipse(x, 14, 9, 18);
      }
    }
    return;
  }

  if (cropId === 'tomato') {
    g.fillStyle(palette.leafDeep, 1);
    g.fillCircle(26, 36, 17);
    g.fillStyle(palette.leaf, 1);
    g.fillCircle(40, 34, 19);
    if (mature) {
      g.fillStyle(palette.danger, 1);
      g.fillCircle(24, 34, 5);
      g.fillCircle(39, 28, 5);
      g.fillCircle(43, 44, 5);
    }
    return;
  }

  g.lineStyle(3, palette.leafDeep, 1);
  g.strokeLineShape(new Phaser.Geom.Line(14, 40, 50, 28));
  g.fillStyle(mature ? palette.pumpkin : palette.leaf, 1);
  g.fillEllipse(34, 40, mature ? 34 : 24, mature ? 28 : 18);
  if (mature) {
    g.lineStyle(2, palette.roof, 0.45);
    g.strokeLineShape(new Phaser.Geom.Line(28, 29, 28, 51));
    g.strokeLineShape(new Phaser.Geom.Line(34, 28, 34, 52));
    g.strokeLineShape(new Phaser.Geom.Line(40, 29, 40, 51));
  }
}
