import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { isPortraitFallbackNeeded } from '../src/ui/portrait';

const css = readFileSync(new URL('../src/ui/styles/global.css', import.meta.url), 'utf8');

describe('responsive rules', () => {
  it('shows the portrait fallback only on narrow portrait viewports', () => {
    expect(isPortraitFallbackNeeded(390, 844)).toBe(true);
    expect(isPortraitFallbackNeeded(430, 932)).toBe(true);
    expect(isPortraitFallbackNeeded(852, 393)).toBe(false);
    expect(isPortraitFallbackNeeded(1366, 768)).toBe(false);
    expect(isPortraitFallbackNeeded(768, 1024)).toBe(false);
  });

  it('keeps top-level UI layers transparent so farm canvas input is reachable', () => {
    expect(css).toContain(`#ui-root > * {
  pointer-events: none;
}`);
  });
});
