import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/state/types';

describe('audio feedback', () => {
  it('maps gameplay events to sound cues', async () => {
    const audioModule = await import('../src/ui/audio');
    const soundCueForEvent = (audioModule as Record<string, unknown>).soundCueForEvent as
      | ((event: GameEvent) => string | null)
      | undefined;

    expect(soundCueForEvent).toBeTypeOf('function');
    expect(soundCueForEvent?.({ type: 'PLANTED', plot: 0, cropId: 'radish' })).toBe('plant');
    expect(soundCueForEvent?.({ type: 'WATERED', plot: 0 })).toBe('water');
    expect(
      soundCueForEvent?.({
        type: 'FISH_FAILED',
        outcome: 'early',
      }),
    ).toBe('fish-failed');
    expect(soundCueForEvent?.({ type: 'SAVE_FAILED' })).toBeNull();
  });

  it('does not play sounds while sound is disabled', async () => {
    const audioModule = await import('../src/ui/audio');
    const shouldPlaySound = (audioModule as Record<string, unknown>).shouldPlaySound as
      | ((soundEnabled: boolean, event: GameEvent) => boolean)
      | undefined;

    expect(shouldPlaySound).toBeTypeOf('function');
    expect(shouldPlaySound?.(true, { type: 'SOLD', itemId: 'crop_radish', qty: 1, coins: 22 })).toBe(
      true,
    );
    expect(shouldPlaySound?.(false, { type: 'SOLD', itemId: 'crop_radish', qty: 1, coins: 22 })).toBe(
      false,
    );
    expect(shouldPlaySound?.(true, { type: 'SAVE_FAILED' })).toBe(false);
  });
});
