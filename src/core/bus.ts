import type { GameEvent } from '../state/types';

type EventType = GameEvent['type'];
type EventOf<TType extends EventType> = Extract<GameEvent, { type: TType }>;
type Handler = (event: GameEvent) => void;

export interface EventBus {
  subscribe<TType extends EventType>(
    type: TType,
    handler: (event: EventOf<TType>) => void,
  ): () => void;
  publish(event: GameEvent): void;
}

export function createBus(): EventBus {
  const subscribers = new Map<EventType, Set<Handler>>();

  return {
    subscribe(type, handler) {
      const wrapped: Handler = (event) => handler(event as EventOf<typeof type>);
      const handlers = subscribers.get(type) ?? new Set<Handler>();
      handlers.add(wrapped);
      subscribers.set(type, handlers);

      return () => {
        handlers.delete(wrapped);
        if (handlers.size === 0) {
          subscribers.delete(type);
        }
      };
    },

    publish(event) {
      const handlers = subscribers.get(event.type);
      if (!handlers) {
        return;
      }

      for (const handler of [...handlers]) {
        handler(event);
      }
    },
  };
}
