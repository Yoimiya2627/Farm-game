import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAutosaveController } from '../src/core/autosave';
import { createBus } from '../src/core/bus';
import { createDispatcher, shouldAutosaveImmediately } from '../src/core/dispatch';
import { createStore } from '../src/core/store';
import { newGameState } from '../src/state/initial';
import { SAVE_KEY, type StorageLike } from '../src/state/save';
import type { GameEvent } from '../src/state/types';
import { getSaveManagementViewModel, getSettingsCopy } from '../src/ui/modals/settings';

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

class ThrowingSetStorage extends MemoryStorage {
  setItem(): void {
    throw new Error('blocked');
  }
}

describe('persistence wiring', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('classifies immediate autosave actions in the dispatcher layer', () => {
    expect(shouldAutosaveImmediately('SLEEP')).toBe(true);
    expect(shouldAutosaveImmediately('UNLOCK_PLOT')).toBe(true);
    expect(shouldAutosaveImmediately('BUY_SEED')).toBe(true);
    expect(shouldAutosaveImmediately('SELL_ITEM')).toBe(true);
    expect(shouldAutosaveImmediately('SET_SOUND' as Parameters<typeof shouldAutosaveImmediately>[0])).toBe(
      true,
    );
    expect(shouldAutosaveImmediately('RESET_SAVE')).toBe(true);
    expect(shouldAutosaveImmediately('TILL')).toBe(false);
    expect(shouldAutosaveImmediately('PLANT')).toBe(false);
    expect(shouldAutosaveImmediately('WATER')).toBe(false);
    expect(shouldAutosaveImmediately('HARVEST')).toBe(false);
    expect(shouldAutosaveImmediately('FISH_CAST')).toBe(false);
    expect(shouldAutosaveImmediately('FISH_RESOLVE')).toBe(false);
  });

  it('passes save timing and updated state through successful dispatches', () => {
    const store = createStore(newGameState(100));
    const calls: Array<{ immediate: boolean; coins: number; updatedAt: number }> = [];
    const dispatch = createDispatcher({
      store,
      bus: createBus(),
      rng: () => 0,
      now: () => 999,
      scheduleAutosave: (request) => {
        calls.push({
          immediate: request.immediate,
          coins: request.state.coins,
          updatedAt: request.state.updatedAt,
        });
      },
    });

    dispatch({ type: 'TILL', plot: 0 });
    dispatch({ type: 'BUY_SEED', cropId: 'radish', qty: 1 });

    expect(calls).toEqual([
      { immediate: false, coins: 80, updatedAt: 999 },
      { immediate: true, coins: 70, updatedAt: 999 },
    ]);
    expect(store.getState().updatedAt).toBe(999);
  });

  it('debounces normal saves and flushes the latest state', () => {
    vi.useFakeTimers();
    const storage = new MemoryStorage();
    const store = createStore(newGameState(1));
    const controller = createAutosaveController({
      storage,
      bus: createBus(),
      getState: () => store.getState(),
      delayMs: 300,
    });

    store.commit({ ...store.getState(), coins: 91 });
    controller.schedule({
      action: { type: 'TILL', plot: 0 },
      state: store.getState(),
      immediate: false,
    });
    store.commit({ ...store.getState(), coins: 123 });

    vi.advanceTimersByTime(299);
    expect(storage.getItem(SAVE_KEY)).toBeNull();

    vi.advanceTimersByTime(1);
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').coins).toBe(123);
  });

  it('saves immediate requests synchronously', () => {
    const storage = new MemoryStorage();
    const state = { ...newGameState(1), coins: 77 };
    const controller = createAutosaveController({
      storage,
      bus: createBus(),
      getState: () => state,
    });

    controller.schedule({
      action: { type: 'BUY_SEED', cropId: 'radish', qty: 1 },
      state,
      immediate: true,
    });

    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').coins).toBe(77);
  });

  it('pauses autosave while still allowing manual saves and reset saves', () => {
    vi.useFakeTimers();
    const storage = new MemoryStorage();
    const state = { ...newGameState(1), coins: 77 };
    const controller = createAutosaveController({
      storage,
      bus: createBus(),
      getState: () => state,
      delayMs: 300,
    });

    controller.setPaused(true);
    controller.schedule({
      action: { type: 'TILL', plot: 0 },
      state,
      immediate: false,
    });
    vi.advanceTimersByTime(300);
    expect(storage.getItem(SAVE_KEY)).toBeNull();

    controller.schedule({
      action: { type: 'BUY_SEED', cropId: 'radish', qty: 1 },
      state,
      immediate: true,
    });
    expect(storage.getItem(SAVE_KEY)).toBeNull();

    expect(controller.saveNow(state)).toEqual({ ok: true });
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').coins).toBe(77);

    const resetState = { ...newGameState(2), coins: 80 };
    controller.schedule({
      action: { type: 'RESET_SAVE', now: 2 },
      state: resetState,
      immediate: true,
    });
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').createdAt).toBe(2);
  });

  it('publishes one save failure warning while continuing to retry', () => {
    const bus = createBus();
    const failures: GameEvent[] = [];
    bus.subscribe('SAVE_FAILED', (event) => failures.push(event));
    const controller = createAutosaveController({
      storage: new ThrowingSetStorage(),
      bus,
      getState: () => newGameState(1),
    });

    expect(controller.saveNow().ok).toBe(false);
    expect(controller.saveNow().ok).toBe(false);

    expect(failures).toHaveLength(1);
  });

  it('exposes the required settings copy', () => {
    expect(getSettingsCopy()).toMatchObject({
      sound: '音效',
      soundOn: '开',
      soundOff: '关',
      reset: '重置存档',
      saveManagement: '存档管理',
      saveNow: '立即存档',
      autosave: '自动存档',
      resetConfirm: '将删除全部进度，无法恢复',
      confirmReset: '确认重置',
      cancelReset: '取消',
      storageNote: '进度保存在当前浏览器和设备上',
      version: 'v1.1',
    });
  });

  it('formats the autosave status line without leaking template placeholders', () => {
    const model = getSaveManagementViewModel(newGameState(1), false);
    const autosaveLine = (model as { autosaveLine?: string }).autosaveLine;

    expect(autosaveLine).toBe(`${model.autosaveLabel}\uFF1A${model.autosaveStatus}`);
    expect(autosaveLine).not.toContain('{');
  });

  it('builds save management view models from state and autosave status', () => {
    expect(getSaveManagementViewModel(newGameState(1), false)).toMatchObject({
      versionLine: '存档版本 v2',
      autosaveStatus: '开',
      autosaveToggle: '暂停自动存档',
    });
    expect(getSaveManagementViewModel(newGameState(1), true)).toMatchObject({
      versionLine: '存档版本 v2',
      autosaveStatus: '已暂停',
      autosaveToggle: '恢复自动存档',
    });
  });
});
