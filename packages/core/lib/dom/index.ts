export const ensureNode = (
  selectorOrNode: string | React.JSX.Element | DocumentFragment | HTMLElement
): Element | DocumentFragment =>
  typeof selectorOrNode === 'string' && typeof document !== 'undefined'
    ? document.querySelector(selectorOrNode) || document.createElement('div')
    : selectorOrNode as Element | DocumentFragment;

export declare interface MarqueeRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export declare interface MarqueeSelectionOptions {
  selector?: string;
  getId?(element: HTMLElement): string | null | undefined;
}

export const getMarqueeRect = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): MarqueeRect => ({
  left: Math.min(x1, x2),
  top: Math.min(y1, y2),
  right: Math.max(x1, x2),
  bottom: Math.max(y1, y2),
});

export const getMarqueeSelection = (
  container: ParentNode,
  rect: MarqueeRect,
  {
    selector = '[data-marquee-id]',
    getId = element => element.getAttribute('data-marquee-id'),
  }: MarqueeSelectionOptions = {},
): string[] => {
  const ids = new Set<string>();

  container.querySelectorAll<HTMLElement>(selector).forEach(element => {
    const id = getId(element);

    if (!id || element.offsetParent === null) {
      return;
    }

    const r = element.getBoundingClientRect();
    const touches = r.width > 0 && r.height > 0 &&
      r.left < rect.right && r.right > rect.left &&
      r.top < rect.bottom && r.bottom > rect.top;
    const containsBox = r.left <= rect.left && r.right >= rect.right &&
      r.top <= rect.top && r.bottom >= rect.bottom;

    if (touches && !containsBox) {
      ids.add(id);
    }
  });

  return Array.from(ids);
};
