import { describe, expect, it, vi } from 'vitest';
import type { CurrentObjective } from '../src/systems/guidance';
import { acknowledgeGuidanceMoment } from '../src/ui/guidance';

describe('guidance UI helpers', () => {
  it('marks a one-time guidance moment as seen when it is shown', () => {
    const dispatch = vi.fn();
    const objective = {
      id: 'day2GrowthWatered',
      momentId: 'day2.wateredGrowth',
    } as CurrentObjective;

    acknowledgeGuidanceMoment(objective, dispatch, (callback) => callback());

    expect(dispatch).toHaveBeenCalledWith({
      type: 'MARK_GUIDANCE_MOMENT',
      momentId: 'day2.wateredGrowth',
    });
  });

  it('does not dispatch when the current objective has no one-time moment', () => {
    const dispatch = vi.fn();
    const objective = { id: 'waterCrops' } as CurrentObjective;

    acknowledgeGuidanceMoment(objective, dispatch, (callback) => callback());

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('defers moment acknowledgement so outer gameplay autosaves cannot overwrite it', () => {
    const dispatch = vi.fn();
    const scheduled: Array<() => void> = [];
    const objective = {
      id: 'day2GrowthWatered',
      momentId: 'day2.wateredGrowth',
    } as CurrentObjective;

    acknowledgeGuidanceMoment(objective, dispatch, (callback) => scheduled.push(callback));

    expect(dispatch).not.toHaveBeenCalled();
    expect(scheduled).toHaveLength(1);

    scheduled[0]();

    expect(dispatch).toHaveBeenCalledWith({
      type: 'MARK_GUIDANCE_MOMENT',
      momentId: 'day2.wateredGrowth',
    });
  });
});
