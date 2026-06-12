import { describe, expect, it } from 'vitest';
import { newGameState } from '../src/state/initial';
import { getTaskRows } from '../src/ui/modals/tasks';

describe('tasks panel model', () => {
  it('lists the five starter tasks with progress and reward labels', () => {
    const rows = getTaskRows(newGameState(1));
    expect(rows).toHaveLength(5);
    expect(rows[0]).toMatchObject({
      id: 't_plant',
      name: '播下希望',
      progressText: '0/2',
      rewardText: '+20',
      done: false,
    });
    expect(rows[1]).toMatchObject({
      id: 't_water',
      rewardText: '萝卜种子 ×2',
    });
  });

  it('marks completed tasks with capped progress', () => {
    const state = {
      ...newGameState(1),
      tasks: {
        ...newGameState(1).tasks,
        t_water: { progress: 2, done: true },
      },
    };

    expect(getTaskRows(state)[1]).toMatchObject({
      progressText: '2/2',
      done: true,
    });
  });
});
