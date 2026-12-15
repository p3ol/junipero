globalThis.ResizeObserver = class ResizeObserver {
  observe (): void {
    return void 0;
  }
  unobserve (): void {
    return void 0;
  }
  disconnect (): void {
    return void 0;
  }
};

if (typeof window !== 'undefined') {
  window.HTMLElement.prototype.scrollIntoView = function () {};

  window.HTMLElement.prototype.hasPointerCapture = function () {
    return false;
  };

  window.HTMLElement.prototype.setPointerCapture = function () {};

  window.HTMLElement.prototype.releasePointerCapture = function () {};

  window.matchMedia = window.matchMedia || ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList);

  if (!window.PointerEvent) {
    window.PointerEvent = class PointerEvent extends MouseEvent {
      pointerId: number;
      pointerType: string;

      constructor (type: string, params: PointerEventInit = {}) {
        super(type, params);
        this.pointerId = params.pointerId ?? 1;
        this.pointerType = params.pointerType ?? 'mouse';
      }
    } as typeof window.PointerEvent;
  }
}
