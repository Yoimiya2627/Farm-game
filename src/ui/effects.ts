import type { EventBus } from '../core/bus';

export function mountUiEffects(root: HTMLElement, bus: EventBus): void {
  bus.subscribe('SOLD', (event) => {
    const target = document.querySelector<HTMLElement>('.hud-status');
    if (!target) {
      return;
    }

    const rect = target.getBoundingClientRect();
    const float = document.createElement('div');
    float.className = 'coin-float';
    float.textContent = `+¥${event.coins}`;
    float.style.left = `${rect.left + Math.min(rect.width - 36, 84)}px`;
    float.style.top = `${rect.top + rect.height + 6}px`;
    root.append(float);
    window.setTimeout(() => float.remove(), 950);
  });
}
