import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const mainSource = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const farmSceneSource = readFileSync(new URL('../src/game/FarmScene.ts', import.meta.url), 'utf8');

describe('farm scene registration', () => {
  it('provides a scene class factory for Phaser production boot', () => {
    expect(mainSource).toContain('createFarmSceneClass({ store, bus })');
    expect(mainSource).not.toContain('new FarmScene({ store, bus })');
  });

  it('uses the Canvas renderer to avoid WebGL black-screen fallback failures', () => {
    expect(mainSource).toContain('type: Phaser.CANVAS');
    expect(mainSource).not.toContain('type: Phaser.AUTO');
  });

  it('listens for render-only guidance highlight events in the Phaser scene', () => {
    expect(farmSceneSource).toContain('farm:guidance-highlight');
    expect(farmSceneSource).toContain('clearGuidanceHighlight');
    expect(farmSceneSource).not.toContain('selectCurrentObjective');
  });

  it('keeps a click fallback for browser automation and click-only canvas input', () => {
    expect(farmSceneSource).toContain("canvas.addEventListener('pointerdown'");
    expect(farmSceneSource).toContain("canvas.addEventListener('click'");
    expect(farmSceneSource).toContain("canvas.removeEventListener('click'");
    expect(farmSceneSource).toContain('lastCanvasPointerDownAt');
  });
});
