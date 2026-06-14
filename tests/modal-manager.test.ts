import { afterEach, describe, expect, it, vi } from 'vitest';
import { createModalManager } from '../src/ui/modalManager';

class FakeElement {
  className = '';
  dataset: Record<string, string> = {};
  innerHTML = '';
  textContent = '';
  removed = false;
  readonly children: FakeElement[] = [];
  readonly attributes: Record<string, string> = {};
  readonly listeners: Record<string, Array<(event: Event) => void>> = {};

  constructor(readonly tagName: string) {}

  append(...children: FakeElement[]): void {
    this.children.push(...children);
  }

  remove(): void {
    this.removed = true;
  }

  setAttribute(name: string, value: string): void {
    this.attributes[name] = value;
  }

  addEventListener(name: string, listener: (event: Event) => void): void {
    this.listeners[name] = [...(this.listeners[name] ?? []), listener];
  }
}

function setupFakeDom(): FakeElement {
  const root = new FakeElement('root');
  vi.stubGlobal('document', {
    createElement: (tagName: string) => new FakeElement(tagName),
  });
  vi.stubGlobal('window', {
    dispatchEvent: vi.fn(),
  });
  vi.stubGlobal('CustomEvent', class {
    constructor(
      readonly type: string,
      readonly init?: CustomEventInit,
    ) {}
  });
  return root;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('modal manager', () => {
  it('allows an onClose handler to open the next modal without recursion or losing its close handler', () => {
    const root = setupFakeDom();
    const manager = createModalManager(root as unknown as HTMLElement);
    let firstClosed = 0;
    let secondClosed = 0;

    manager.open({
      title: 'first',
      onClose: () => {
        firstClosed += 1;
        manager.open({
          title: 'second',
          onClose: () => {
            secondClosed += 1;
          },
        });
      },
    });

    manager.close();

    expect(firstClosed).toBe(1);
    expect(manager.isOpen()).toBe(true);

    manager.close();

    expect(secondClosed).toBe(1);
    expect(manager.isOpen()).toBe(false);
  });
});
