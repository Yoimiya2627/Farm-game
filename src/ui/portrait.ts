import { t } from '../data/strings';

export interface PortraitFallbackController {
  refresh(): void;
}

export function isPortraitFallbackNeeded(width: number, height: number): boolean {
  return width < height && width <= 700;
}

export function mountPortraitFallback(root: HTMLElement): PortraitFallbackController {
  let dismissed = false;
  let prompt: HTMLElement | undefined;

  function close(): void {
    prompt?.remove();
    prompt = undefined;
  }

  function refresh(): void {
    if (dismissed || !isPortraitFallbackNeeded(window.innerWidth, window.innerHeight)) {
      close();
      return;
    }

    if (prompt) {
      return;
    }

    prompt = document.createElement('section');
    prompt.className = 'portrait-fallback';
    prompt.setAttribute('role', 'dialog');
    prompt.setAttribute('aria-modal', 'true');
    prompt.innerHTML = `
      <div class="portrait-panel">
        <h2>${t('portrait.title')}</h2>
        <button class="primary-action portrait-continue" type="button">${t('portrait.continue')}</button>
      </div>
    `;
    prompt.querySelector<HTMLButtonElement>('.portrait-continue')?.addEventListener('click', () => {
      dismissed = true;
      close();
    });
    root.append(prompt);
  }

  window.addEventListener('resize', refresh);
  window.addEventListener('orientationchange', refresh);
  refresh();

  return { refresh };
}
