export type IconName =
  | 'coin'
  | 'energy'
  | 'tasks'
  | 'inventory'
  | 'shop'
  | 'settings'
  | 'hoe'
  | 'seed'
  | 'water'
  | 'harvest'
  | 'lock'
  | 'moon'
  | 'close'
  | 'fish';

const paths: Record<IconName, string> = {
  coin: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8M10 9h4a2 2 0 0 1 0 6h-4"/>',
  energy: '<path d="M13 2 5 14h6l-1 8 9-13h-6l1-7Z"/>',
  tasks: '<rect x="6" y="4" width="12" height="16" rx="3"/><path d="M9 9h6M9 13h6M9 17h4"/>',
  inventory: '<path d="M5 9h14l-2 11H7L5 9Z"/><path d="M8 9a4 4 0 0 1 8 0"/>',
  shop: '<path d="M4 10h16l-2-5H6l-2 5Z"/><path d="M6 10v10h12V10M9 20v-6h6v6"/>',
  settings:
    '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  hoe: '<path d="M4 20 17 7"/><path d="M14 4h6v6"/>',
  seed: '<path d="M12 20C6 15 6 8 12 4c6 4 6 11 0 16Z"/><path d="M12 20V8"/>',
  water: '<path d="M12 3C8 8 6 11 6 15a6 6 0 0 0 12 0c0-4-2-7-6-12Z"/>',
  harvest: '<path d="M4 16c7 0 12-5 14-12 2 8-2 16-11 16"/><path d="M5 20 20 5"/>',
  lock: '<rect x="6" y="10" width="12" height="10" rx="3"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 7 7 0 1 0 20 14.5Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  fish: '<path d="M3 12s4-6 10-6c5 0 8 6 8 6s-3 6-8 6C7 18 3 12 3 12Z"/><path d="M3 12 1 9v6l2-3Z"/><circle cx="16" cy="11" r="1"/>',
};

export function icon(name: IconName): string {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
