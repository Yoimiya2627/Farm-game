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

  it('keeps modal body scrollable inside short viewports', () => {
    expect(css).toContain('grid-template-rows: auto minmax(0, 1fr)');
    expect(css).toContain('overflow: auto');
  });

  it('keeps the settings sound toggle in a stable touch-friendly row', () => {
    expect(css).toContain('.settings-sound-row');
    expect(css).toContain('grid-template-columns: 1fr auto');
    expect(css).toContain('.settings-sound-toggle');
  });

  it('keeps the settings save management area touch-friendly', () => {
    expect(css).toContain('.settings-save-section');
    expect(css).toContain('.settings-save-actions');
    expect(css).toContain('.settings-save-now');
    expect(css).toContain('.settings-autosave-toggle');
    expect(css).toContain('.settings-modal .modal-body');
  });

  it('compacts fishing panels for short landscape phone viewports', () => {
    expect(css).toContain('@media (max-height: 460px) and (orientation: landscape)');
    expect(css).toContain('.fishing-modal .modal-body');
    expect(css).toContain('min-height: 132px');
  });

  it('positions the guidance objective bar outside the main farm grid on phone landscape', () => {
    expect(css).toContain('.guidance-layer');
    expect(css).toContain('.guidance-objective');
    expect(css).toContain('@media (max-height: 460px) and (orientation: landscape)');
    expect(css).toContain('.guidance-objective');
    expect(css).toContain('.guidance-cta');
    expect(css).toContain('min-height: 44px');
  });
});
