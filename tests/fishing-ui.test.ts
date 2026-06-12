import { describe, expect, it } from 'vitest';
import { newGameState } from '../src/state/initial';
import { getFishingViewModel } from '../src/ui/modals/fishing';

describe('fishing UI model', () => {
  it('disables casting with a clear reason under 8 energy', () => {
    expect(getFishingViewModel({ ...newGameState(1), energy: 7 }, { phase: 'idle' })).toMatchObject({
      primaryLabel: '开始垂钓（-8 体力）',
      primaryDisabled: true,
      status: '体力不足（需要 8 体力）',
    });
  });

  it('describes waiting, bite, and result phases', () => {
    const state = newGameState(1);
    expect(getFishingViewModel(state, { phase: 'waiting' })).toMatchObject({
      primaryLabel: '收杆！',
      status: '等待鱼儿上钩…',
    });
    expect(getFishingViewModel(state, { phase: 'bite' })).toMatchObject({
      primaryLabel: '收杆！',
      showBite: true,
    });
    expect(getFishingViewModel(state, { phase: 'result', outcome: 'hit', fishName: '锦鲤' })).toMatchObject({
      status: '钓到了锦鲤！已放入背包',
    });
    expect(getFishingViewModel(state, { phase: 'result', outcome: 'late' })).toMatchObject({
      status: '没抓住时机，鱼跑了…',
    });
  });
});
