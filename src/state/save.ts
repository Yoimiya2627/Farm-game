import { plotCount } from '../data/balance';
import { tasks } from '../data/tasks';
import { newGameState } from './initial';
import type { GameState, Plot } from './types';

export const SAVE_KEY = 'farm_game_save_v1';
export const SAVE_BACKUP_KEY = 'farm_game_save_backup';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type LoadRecovery = 'fresh' | 'loaded' | 'corrupt-reset' | 'storage-failed';

export interface LoadResult {
  state: GameState;
  recovered: LoadRecovery;
}

export interface StorageResult {
  ok: boolean;
}

export function save(state: GameState, storage: StorageLike): StorageResult {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function reset(storage: StorageLike): StorageResult {
  try {
    storage.removeItem(SAVE_KEY);
    storage.removeItem(SAVE_BACKUP_KEY);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function load(storage: StorageLike, now: number): LoadResult {
  let raw: string | null;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return {
      state: newGameState(now),
      recovered: 'storage-failed',
    };
  }

  if (raw === null) {
    return {
      state: newGameState(now),
      recovered: 'fresh',
    };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (isGameState(parsed)) {
      return {
        state: parsed,
        recovered: 'loaded',
      };
    }
  } catch {
    backupCorruptSave(raw, storage);
    return {
      state: newGameState(now),
      recovered: 'corrupt-reset',
    };
  }

  backupCorruptSave(raw, storage);
  return {
    state: newGameState(now),
    recovered: 'corrupt-reset',
  };
}

export function hasInvalidStoredSave(storage: StorageLike): boolean {
  let raw: string | null;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return false;
  }

  if (raw === null) {
    return false;
  }

  try {
    return !isGameState(JSON.parse(raw));
  } catch {
    return true;
  }
}

function backupCorruptSave(raw: string, storage: StorageLike): void {
  try {
    storage.setItem(SAVE_BACKUP_KEY, raw);
    storage.removeItem(SAVE_KEY);
  } catch {
    // Recovery should never block starting a fresh in-memory session.
  }
}

function isGameState(value: unknown): value is GameState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    value.version === 1 &&
    isFiniteNumber(value.day) &&
    isFiniteNumber(value.coins) &&
    isFiniteNumber(value.energy) &&
    Array.isArray(value.plots) &&
    value.plots.length === plotCount &&
    value.plots.every(isPlot) &&
    isRecord(value.inventory) &&
    isTaskRecord(value.tasks) &&
    value.houseLevel === 1 &&
    isRecord(value.stats) &&
    isRecord(value.settings) &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt)
  );
}

function isTaskRecord(value: unknown): value is GameState['tasks'] {
  if (!isRecord(value)) {
    return false;
  }

  return tasks.every((task) => {
    const progress = value[task.id];
    return (
      isRecord(progress) &&
      isFiniteNumber(progress.progress) &&
      typeof progress.done === 'boolean'
    );
  });
}

function isPlot(value: unknown): value is Plot {
  if (!isRecord(value) || typeof value.status !== 'string') {
    return false;
  }

  return ['locked', 'empty', 'tilled', 'planted', 'mature'].includes(value.status);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
