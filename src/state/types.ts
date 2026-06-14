import type { CropId } from '../data/crops';
import type { FishId } from '../data/fish';
import type { GuidanceMomentId } from '../data/guidance';
import type { ItemId } from '../data/items';
import type { TaskId } from '../data/tasks';

export type { CropId, FishId, ItemId, TaskId };

export type PlotStatus = 'locked' | 'empty' | 'tilled' | 'planted' | 'mature';

export interface Plot {
  status: PlotStatus;
  cropId?: CropId;
  growthDays?: number;
  wateredToday?: boolean;
}

export interface TaskProgress {
  progress: number;
  done: boolean;
}

export interface GameStats {
  totalHarvests: number;
  totalEarned: number;
  totalCasts: number;
  fishCaught: Partial<Record<FishId, number>>;
}

export interface GuidanceState {
  welcomeSeen: boolean;
  seenMoments: Partial<Record<GuidanceMomentId, boolean>>;
}

export interface GameState {
  version: 2;
  day: number;
  coins: number;
  energy: number;
  plots: Plot[];
  inventory: Partial<Record<ItemId, number>>;
  tasks: Record<TaskId, TaskProgress>;
  houseLevel: 1;
  stats: GameStats;
  guidance: GuidanceState;
  settings: {
    sound: boolean;
  };
  createdAt: number;
  updatedAt: number;
}

export type ErrorCode =
  | 'ERR_NO_ENERGY'
  | 'ERR_NO_COINS'
  | 'ERR_NO_SEED'
  | 'ERR_NO_ITEMS'
  | 'ERR_BAD_STATE'
  | 'ERR_LOCKED';

export type GameEvent =
  | { type: 'TILLED'; plot: number }
  | { type: 'PLANTED'; plot: number; cropId: CropId }
  | { type: 'WATERED'; plot: number }
  | { type: 'HARVESTED'; plot: number; cropId: CropId; itemId: ItemId }
  | { type: 'SOLD'; itemId: ItemId; qty: number; coins: number }
  | { type: 'BOUGHT'; cropId: CropId; qty: number; coins: number }
  | { type: 'PLOT_UNLOCKED'; plot: number }
  | { type: 'DAY_STARTED'; day: number }
  | { type: 'FISH_CAUGHT'; fishId: FishId; itemId: ItemId }
  | { type: 'FISH_FAILED'; outcome: 'early' | 'late' }
  | { type: 'TASK_COMPLETED'; taskId: TaskId }
  | { type: 'TASKS_ALL_DONE' }
  | { type: 'ACTION_FAILED'; code: ErrorCode }
  | { type: 'SAVE_FAILED' }
  | { type: 'GAME_RESET' };
