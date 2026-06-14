import { t } from '../data/strings';
import { icon } from './icons';

export interface ModalHandle {
  body: HTMLElement;
  panel: HTMLElement;
  close(): void;
}

export interface ModalOptions {
  title: string;
  className?: string;
  dismissible?: boolean;
  onClose?: () => void;
}

export interface ModalManager {
  open(options: ModalOptions): ModalHandle;
  close(): void;
  isOpen(): boolean;
}

export function createModalManager(root: HTMLElement): ModalManager {
  let current: HTMLElement | undefined;
  let currentOnClose: (() => void) | undefined;

  function close(): void {
    const closing = current;
    const onClose = currentOnClose;
    current = undefined;
    currentOnClose = undefined;
    closing?.remove();
    clearGuidanceHighlights();
    onClose?.();
  }

  return {
    open({ title, className = '', dismissible = true, onClose }) {
      close();

      const backdrop = document.createElement('div');
      backdrop.className = ['modal-backdrop', className].filter(Boolean).join(' ');
      backdrop.dataset.modal = 'true';

      const panel = document.createElement('section');
      panel.className = 'modal-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');

      const heading = document.createElement('h2');
      heading.className = 'modal-title';
      heading.textContent = title;

      const closeButton = document.createElement('button');
      closeButton.className = 'modal-close';
      closeButton.type = 'button';
      closeButton.setAttribute('aria-label', t('action.close'));
      closeButton.innerHTML = icon('close');
      closeButton.addEventListener('click', close);

      const header = document.createElement('header');
      header.className = 'modal-header';
      header.append(heading, closeButton);

      const body = document.createElement('div');
      body.className = 'modal-body';

      panel.append(header, body);
      backdrop.append(panel);
      backdrop.addEventListener('pointerdown', (event) => {
        if (dismissible && event.target === backdrop) {
          close();
        }
      });

      root.append(backdrop);
      current = backdrop;
      currentOnClose = onClose;

      return {
        body,
        panel,
        close,
      };
    },

    close,

    isOpen() {
      return current !== undefined;
    },
  };
}

function clearGuidanceHighlights(): void {
  window.dispatchEvent(new CustomEvent('farm:guidance-highlight', { detail: { kind: 'clear' } }));
  window.dispatchEvent(new CustomEvent('farm:guidance-clear-ui-highlight'));
}
