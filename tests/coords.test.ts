import { describe, expect, it } from 'vitest';
import { farmLayout } from '../src/game/coords';

describe('farm scene coordinates', () => {
  it('matches the binding logical scene geometry', () => {
    expect(farmLayout.canvas).toEqual({ width: 1280, height: 720 });
    expect(farmLayout.grid).toMatchObject({
      originX: 420,
      originY: 240,
      cellWidth: 128,
      cellHeight: 112,
      gap: 14,
      columns: 4,
      rows: 3,
    });
    expect(farmLayout.house.footprint).toEqual({ x: 90, y: 110, width: 250, height: 210 });
    expect(farmLayout.pond).toEqual({ cx: 1130, cy: 600, rx: 120, ry: 80 });
  });
});
