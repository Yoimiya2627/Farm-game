import { describe, expect, it } from 'vitest';
import { farmLayout, pondHitArea, plotCenter } from '../src/game/coords';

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

  it('centers the pond input area so it cannot steal locked plot taps', () => {
    const hitArea = pondHitArea();
    expect(hitArea).toEqual({ x: 120, y: 80, width: 240, height: 160 });

    const lockedPlotCenter = plotCenter(11);
    const localX = lockedPlotCenter.x - farmLayout.pond.cx + farmLayout.pond.rx;
    const localY = lockedPlotCenter.y - farmLayout.pond.cy + farmLayout.pond.ry;
    const dx = (localX - hitArea.x) / farmLayout.pond.rx;
    const dy = (localY - hitArea.y) / farmLayout.pond.ry;
    expect(dx * dx + dy * dy).toBeGreaterThan(1);
  });
});
