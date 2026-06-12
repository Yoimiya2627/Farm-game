import { describe, expect, it } from 'vitest';
import { isPortraitFallbackNeeded } from '../src/ui/portrait';

describe('responsive rules', () => {
  it('shows the portrait fallback only on narrow portrait viewports', () => {
    expect(isPortraitFallbackNeeded(390, 844)).toBe(true);
    expect(isPortraitFallbackNeeded(430, 932)).toBe(true);
    expect(isPortraitFallbackNeeded(852, 393)).toBe(false);
    expect(isPortraitFallbackNeeded(1366, 768)).toBe(false);
    expect(isPortraitFallbackNeeded(768, 1024)).toBe(false);
  });
});
