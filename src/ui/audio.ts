import type { EventBus } from '../core/bus';
import type { GameEvent } from '../state/types';

export type SoundCue =
  | 'till'
  | 'plant'
  | 'water'
  | 'harvest'
  | 'buy'
  | 'sell'
  | 'day'
  | 'fish-caught'
  | 'fish-failed'
  | 'task'
  | 'task-all'
  | 'reset';

interface AudioLike {
  currentTime: number;
  destination: AudioNode;
  createGain(): GainNode;
  createOscillator(): OscillatorNode;
  resume(): Promise<void>;
}

export interface AudioFeedbackOptions {
  bus: EventBus;
  getSoundEnabled: () => boolean;
  createContext?: () => AudioLike;
  listenTarget?: Pick<Document, 'addEventListener' | 'removeEventListener'>;
}

export function soundCueForEvent(event: GameEvent): SoundCue | null {
  switch (event.type) {
    case 'TILLED':
      return 'till';
    case 'PLANTED':
      return 'plant';
    case 'WATERED':
      return 'water';
    case 'HARVESTED':
      return 'harvest';
    case 'BOUGHT':
      return 'buy';
    case 'SOLD':
      return 'sell';
    case 'DAY_STARTED':
      return 'day';
    case 'FISH_CAUGHT':
      return 'fish-caught';
    case 'FISH_FAILED':
      return 'fish-failed';
    case 'TASK_COMPLETED':
      return 'task';
    case 'TASKS_ALL_DONE':
      return 'task-all';
    case 'GAME_RESET':
      return 'reset';
    default:
      return null;
  }
}

export function shouldPlaySound(soundEnabled: boolean, event: GameEvent): boolean {
  return soundEnabled && soundCueForEvent(event) !== null;
}

export function mountAudioFeedback({
  bus,
  getSoundEnabled,
  createContext = createBrowserAudioContext,
  listenTarget = document,
}: AudioFeedbackOptions): () => void {
  let userGestureSeen = false;
  let context: AudioLike | null = null;

  const unlock = () => {
    userGestureSeen = true;
    if (context) {
      void context.resume().catch(() => undefined);
    }
  };

  listenTarget.addEventListener('pointerdown', unlock, { passive: true });
  listenTarget.addEventListener('keydown', unlock);

  const playEvent = (event: GameEvent) => {
    if (!userGestureSeen || !shouldPlaySound(getSoundEnabled(), event)) {
      return;
    }

    try {
      context ??= createContext();
      void context.resume().catch(() => undefined);
      playCue(context, soundCueForEvent(event) as SoundCue);
    } catch {
      // Audio is polish only. Never let browser audio failures affect gameplay.
    }
  };

  const unsubscribers = [
    bus.subscribe('TILLED', playEvent),
    bus.subscribe('PLANTED', playEvent),
    bus.subscribe('WATERED', playEvent),
    bus.subscribe('HARVESTED', playEvent),
    bus.subscribe('BOUGHT', playEvent),
    bus.subscribe('SOLD', playEvent),
    bus.subscribe('DAY_STARTED', playEvent),
    bus.subscribe('FISH_CAUGHT', playEvent),
    bus.subscribe('FISH_FAILED', playEvent),
    bus.subscribe('TASK_COMPLETED', playEvent),
    bus.subscribe('TASKS_ALL_DONE', playEvent),
    bus.subscribe('GAME_RESET', playEvent),
  ];

  return () => {
    listenTarget.removeEventListener('pointerdown', unlock);
    listenTarget.removeEventListener('keydown', unlock);
    for (const unsubscribe of unsubscribers) {
      unsubscribe();
    }
  };
}

function createBrowserAudioContext(): AudioLike {
  const AudioContextCtor = window.AudioContext ?? window.webkitAudioContext;
  return new AudioContextCtor();
}

function playCue(context: AudioLike, cue: SoundCue): void {
  const recipe = cueRecipe(cue);
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime;

  oscillator.type = recipe.type;
  oscillator.frequency.setValueAtTime(recipe.frequency, start);
  gain.gain.setValueAtTime(recipe.gain, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + recipe.duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + recipe.duration);
}

function cueRecipe(cue: SoundCue): {
  frequency: number;
  duration: number;
  gain: number;
  type: OscillatorType;
} {
  switch (cue) {
    case 'till':
      return { frequency: 150, duration: 0.045, gain: 0.035, type: 'square' };
    case 'plant':
      return { frequency: 420, duration: 0.06, gain: 0.03, type: 'sine' };
    case 'water':
      return { frequency: 660, duration: 0.08, gain: 0.025, type: 'triangle' };
    case 'harvest':
      return { frequency: 520, duration: 0.11, gain: 0.035, type: 'sine' };
    case 'buy':
      return { frequency: 260, duration: 0.07, gain: 0.028, type: 'triangle' };
    case 'sell':
      return { frequency: 740, duration: 0.12, gain: 0.035, type: 'sine' };
    case 'day':
      return { frequency: 580, duration: 0.16, gain: 0.03, type: 'sine' };
    case 'fish-caught':
      return { frequency: 880, duration: 0.16, gain: 0.035, type: 'triangle' };
    case 'fish-failed':
      return { frequency: 190, duration: 0.14, gain: 0.028, type: 'sawtooth' };
    case 'task':
      return { frequency: 780, duration: 0.14, gain: 0.035, type: 'sine' };
    case 'task-all':
      return { frequency: 980, duration: 0.2, gain: 0.04, type: 'triangle' };
    case 'reset':
      return { frequency: 300, duration: 0.08, gain: 0.025, type: 'sine' };
  }
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
