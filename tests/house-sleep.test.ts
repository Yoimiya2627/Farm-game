import { describe, expect, it } from 'vitest';
import { newGameState } from '../src/state/initial';
import type { GameState } from '../src/state/types';
import { buildSleepWarningLines } from '../src/ui/modals/house';

describe('house sleep warnings', () => {
  it('shows no confirmation lines when nothing important remains', () => {
    expect(buildSleepWarningLines(newGameState(1))).toEqual([]);
  });

  it('lists only unwatered planted plots when that is the only warning', () => {
    const state: GameState = {
      ...newGameState(1),
      plots: newGameState(1).plots.map((plot, index) =>
        index === 0
          ? { status: 'planted', cropId: 'radish', growthDays: 0, wateredToday: false }
          : plot,
      ),
    };

    expect(buildSleepWarningLines(state)).toEqual(['还有 1 块田没浇水，今晚不会生长']);
  });

  it('lists mature unharvested plots separately from unwatered plots', () => {
    const state: GameState = {
      ...newGameState(1),
      plots: newGameState(1).plots.map((plot, index) => {
        if (index === 0) {
          return { status: 'planted', cropId: 'radish', growthDays: 0, wateredToday: false };
        }
        if (index === 1) {
          return { status: 'mature', cropId: 'radish', growthDays: 2, wateredToday: false };
        }
        return plot;
      }),
    };

    expect(buildSleepWarningLines(state)).toEqual([
      '还有 1 块田没浇水，今晚不会生长',
      '还有 1 块田成熟了没收获（不会枯萎）',
    ]);
  });
});
