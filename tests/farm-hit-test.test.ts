import { describe, expect, it } from 'vitest';
import * as coords from '../src/game/coords';

describe('farm hit testing', () => {
  it('maps logical farm coordinates to scene targets', () => {
    const hitTestFarmTarget = (coords as Record<string, unknown>).hitTestFarmTarget;

    expect(hitTestFarmTarget).toBeTypeOf('function');
    expect((hitTestFarmTarget as (point: { x: number; y: number }) => unknown)(coords.plotCenter(0))).toEqual({
      kind: 'plot',
      plotIndex: 0,
    });
    expect((hitTestFarmTarget as (point: { x: number; y: number }) => unknown)(coords.plotCenter(11))).toEqual({
      kind: 'plot',
      plotIndex: 11,
    });
    expect(
      (hitTestFarmTarget as (point: { x: number; y: number }) => unknown)({
        x: coords.farmLayout.house.footprint.x + coords.farmLayout.house.footprint.width / 2,
        y: coords.farmLayout.house.footprint.y + coords.farmLayout.house.footprint.height / 2,
      }),
    ).toEqual({ kind: 'house' });
    expect(
      (hitTestFarmTarget as (point: { x: number; y: number }) => unknown)({
        x: coords.farmLayout.pond.cx,
        y: coords.farmLayout.pond.cy,
      }),
    ).toEqual({ kind: 'pond' });
    expect((hitTestFarmTarget as (point: { x: number; y: number }) => unknown)({ x: 32, y: 42 })).toBeUndefined();
  });
});
