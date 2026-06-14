import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const mainSource = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

describe('farm scene registration', () => {
  it('provides a scene class factory for Phaser production boot', () => {
    expect(mainSource).toContain('createFarmSceneClass({ store, bus })');
    expect(mainSource).not.toContain('new FarmScene({ store, bus })');
  });

  it('uses the Canvas renderer to avoid WebGL black-screen fallback failures', () => {
    expect(mainSource).toContain('type: Phaser.CANVAS');
    expect(mainSource).not.toContain('type: Phaser.AUTO');
  });
});
