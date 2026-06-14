import { describe, expect, it } from 'vitest';
import { createBus } from '../src/core/bus';
import { mulberry32 } from '../src/core/rng';
import { createStore } from '../src/core/store';
import { newGameState } from '../src/state/initial';
import {
  hasInvalidStoredSave,
  load,
  reset,
  save,
  SAVE_BACKUP_KEY,
  SAVE_KEY,
  type StorageLike,
} from '../src/state/save';

class MemoryStorage implements StorageLike {
  private readonly data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

class ThrowingStorage implements StorageLike {
  getItem(): string | null {
    throw new Error('blocked');
  }

  setItem(): void {
    throw new Error('blocked');
  }

  removeItem(): void {
    throw new Error('blocked');
  }
}

describe('state and core plumbing', () => {
  it('creates the specified new game state', () => {
    const state = newGameState(1234);

    expect(state.version).toBe(2);
    expect(state.day).toBe(1);
    expect(state.coins).toBe(80);
    expect(state.energy).toBe(100);
    expect(state.guidance).toEqual({
      welcomeSeen: false,
      seenMoments: {},
    });
    expect(state.inventory.seed_radish).toBe(4);
    expect(state.plots).toHaveLength(12);
    expect(state.plots.slice(0, 8).every((plot) => plot.status === 'empty')).toBe(true);
    expect(state.plots.slice(8).every((plot) => plot.status === 'locked')).toBe(true);
    expect(state.houseLevel).toBe(1);
    expect(state.createdAt).toBe(1234);
    expect(state.updatedAt).toBe(1234);
  });

  it('round-trips save data through injected storage', () => {
    const storage = new MemoryStorage();
    const state = newGameState(1000);
    const saveResult = save({ ...state, coins: 123, updatedAt: 2000 }, storage);

    expect(saveResult).toEqual({ ok: true });
    const loadResult = load(storage, 3000);

    expect(loadResult.recovered).toBe('loaded');
    expect(loadResult.state.coins).toBe(123);
    expect(loadResult.state.updatedAt).toBe(2000);
    expect(loadResult.state).not.toHaveProperty('currentObjectiveId');
  });

  it('migrates an untouched day-one v1 save to v2 guidance defaults while keeping the same storage key', () => {
    const storage = new MemoryStorage();
    const { guidance: _guidance, ...latestState } = newGameState(100);
    const v1State = { ...latestState, version: 1 };
    storage.setItem(SAVE_KEY, JSON.stringify(v1State));

    const result = load(storage, 9999);

    expect(result.recovered).toBe('loaded');
    expect(result.state.version).toBe(2);
    expect(result.state.guidance).toEqual({
      welcomeSeen: false,
      seenMoments: {},
    });
    expect(result.state.coins).toBe(v1State.coins);
    expect(storage.getItem(SAVE_BACKUP_KEY)).toBeNull();
  });

  it('marks migrated v1 saves with existing progress as having seen the welcome', () => {
    const storage = new MemoryStorage();
    const { guidance: _guidance, ...latestState } = newGameState(100);
    const v1State = { ...latestState, version: 1, day: 3 };
    storage.setItem(SAVE_KEY, JSON.stringify(v1State));

    const result = load(storage, 9999);

    expect(result.recovered).toBe('loaded');
    expect(result.state.version).toBe(2);
    expect(result.state.guidance).toEqual({
      welcomeSeen: true,
      seenMoments: {},
    });
    expect(result.state.day).toBe(3);
    expect(storage.getItem(SAVE_BACKUP_KEY)).toBeNull();
  });

  it('backs up corrupt save data and starts fresh', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, '{oops');

    const result = load(storage, 4444);

    expect(result.recovered).toBe('corrupt-reset');
    expect(result.state).toEqual(newGameState(4444));
    expect(storage.getItem(SAVE_BACKUP_KEY)).toBe('{oops');
  });

  it('treats unsupported versions as corrupt and starts fresh', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, JSON.stringify({ ...newGameState(100), version: 999 }));

    const result = load(storage, 5555);

    expect(result.recovered).toBe('corrupt-reset');
    expect(result.state).toEqual(newGameState(5555));
    expect(storage.getItem(SAVE_BACKUP_KEY)).not.toBeNull();
  });

  it('detects invalid stored saves before visibility autosave can overwrite them', () => {
    const storage = new MemoryStorage();

    expect(hasInvalidStoredSave(storage)).toBe(false);

    save(newGameState(1), storage);
    expect(hasInvalidStoredSave(storage)).toBe(false);

    storage.setItem(SAVE_KEY, '{oops');
    expect(hasInvalidStoredSave(storage)).toBe(true);

    storage.setItem(SAVE_KEY, JSON.stringify({ ...newGameState(1), version: 999 }));
    expect(hasInvalidStoredSave(storage)).toBe(true);
  });

  it('reports storage write failures without throwing', () => {
    const storage = new ThrowingStorage();

    expect(save(newGameState(1), storage)).toEqual({ ok: false });
    expect(reset(storage)).toEqual({ ok: false });
    expect(load(storage, 2222)).toEqual({
      recovered: 'storage-failed',
      state: newGameState(2222),
    });
  });

  it('produces deterministic random numbers for a seed', () => {
    const first = mulberry32(42);
    const second = mulberry32(42);

    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });

  it('notifies store subscribers after immutable commits', () => {
    const initial = newGameState(1);
    const store = createStore(initial);
    const observed: number[] = [];

    const unsubscribe = store.subscribe((state) => observed.push(state.coins));
    store.commit({ ...initial, coins: 99 });
    unsubscribe();
    store.commit({ ...initial, coins: 123 });

    expect(store.getState().coins).toBe(123);
    expect(observed).toEqual([99]);
  });

  it('publishes typed events to subscribers', () => {
    const bus = createBus();
    const received: string[] = [];
    const unsubscribe = bus.subscribe('DAY_STARTED', (event) => {
      received.push(`${event.type}:${event.day}`);
    });

    bus.publish({ type: 'DAY_STARTED', day: 2 });
    unsubscribe();
    bus.publish({ type: 'DAY_STARTED', day: 3 });

    expect(received).toEqual(['DAY_STARTED:2']);
  });
});
