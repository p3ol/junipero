import {
  type ComponentPropsWithRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  type MarqueeRect,
  type MarqueeSelectionOptions,
  classNames,
  getMarqueeRect,
  getMarqueeSelection,
} from '@junipero/core';

import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasMarqueeProps
  extends ComponentPropsWithRef<'div'>, MarqueeSelectionOptions {
  disabled?: boolean;
  threshold?: number;
  value?: string[];
  filter?(ids: string[]): string[];
  onMarqueeEnd?(): void;
  onMarqueeStart?(): void;
  onValueChange?(ids: string[]): void;
}

const InfiniteCanvasMarquee = ({
  className,
  disabled = false,
  getId,
  selector = '[data-marquee-id]',
  style,
  threshold = 4,
  value,
  filter,
  onMarqueeEnd,
  onMarqueeStart,
  onValueChange,
  ...rest
}: InfiniteCanvasMarqueeProps) => {
  const {
    cursorMode,
    globalEventsTarget,
    getContent,
    getRoot,
    getView,
  } = useInfiniteCanvas();
  const [box, setBox] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const latest = useRef({
    value, selector, getId, filter, onValueChange, onMarqueeStart, onMarqueeEnd,
  });
  latest.current = {
    value, selector, getId, filter, onValueChange, onMarqueeStart, onMarqueeEnd,
  };

  useEffect(() => {
    const root = getRoot();

    if (!root || disabled || cursorMode !== 'default') {
      return;
    }

    let drag: {
      startX: number;
      startY: number;
      additive: boolean;
      initial: string[];
      last: string;
      started: boolean;
      frame: number | null;
      rect: MarqueeRect | null;
    } | null = null;

    const update = () => {
      const content = getContent();

      if (!drag?.rect || !content) {
        return;
      }

      const { selector: s, getId: g, filter: f } = latest.current;
      const found = getMarqueeSelection(content, drag.rect, {
        selector: s,
        getId: g,
      });
      const ids = f ? f(found) : found;
      const initial = drag.initial;

      emit(drag.additive
        ? [...initial, ...ids.filter(id => !initial.includes(id))]
        : ids);
    };

    const emit = (ids: string[]) => {
      const key = ids.join('\n');

      if (drag && key === drag.last) {
        return;
      }

      if (drag) {
        drag.last = key;
      }

      latest.current.onValueChange?.(ids);
    };

    const stop = () => {
      globalEventsTarget.removeEventListener('mousemove', onMouseMove);
      globalEventsTarget.removeEventListener('mouseup', onMouseUp);
      globalEventsTarget.removeEventListener('keydown', onKeyDown);

      if (drag?.frame) {
        cancelAnimationFrame(drag.frame);
      }

      if (drag?.started) {
        latest.current.onMarqueeEnd?.();
      }

      setBox(null);
    };

    const onMouseMove = (e: MouseEvent) => {
      const content = getContent();

      if (!drag || !content) {
        return;
      }

      const { zoom, offsetX, offsetY } = getView();
      const rootRect = root.getBoundingClientRect();
      const startX = rootRect.left + offsetX + drag.startX * zoom;
      const startY = rootRect.top + offsetY + drag.startY * zoom;

      if (
        !drag.started &&
        Math.abs(e.clientX - startX) < threshold &&
        Math.abs(e.clientY - startY) < threshold
      ) {
        return;
      }

      if (!drag.started) {
        drag.started = true;
        globalThis.getSelection?.()?.removeAllRanges();
        latest.current.onMarqueeStart?.();
      }

      const rect = getMarqueeRect(startX, startY, e.clientX, e.clientY);

      setBox({
        x: rect.left - rootRect.left,
        y: rect.top - rootRect.top,
        width: rect.right - rect.left,
        height: rect.bottom - rect.top,
      });

      if (drag.frame) {
        cancelAnimationFrame(drag.frame);
      }

      drag.rect = rect;
      drag.frame = requestAnimationFrame(() => {
        if (drag) {
          drag.frame = null;
        }

        update();
      });
    };

    const onMouseUp = () => {
      const current = drag;

      if (current?.frame) {
        update();
      }

      stop();
      drag = null;

      if (current && !current.started && !current.additive) {
        latest.current.onValueChange?.([]);
      }
    };

    const onKeyDown = (e: Event) => {
      if ((e as KeyboardEvent).key !== 'Escape' || !drag) {
        return;
      }

      const initial = drag.initial;
      const started = drag.started;

      stop();
      drag = null;

      if (started) {
        latest.current.onValueChange?.(initial);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Element | null;

      if (
        e.button !== 0 ||
        e.defaultPrevented ||
        !target?.closest ||
        target.closest('[data-marquee-ignore]') ||
        target.closest(latest.current.selector)
      ) {
        return;
      }

      e.preventDefault();

      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body
      ) {
        document.activeElement.blur();
      }

      const { zoom, offsetX, offsetY } = getView();
      const rootRect = root.getBoundingClientRect();

      drag = {
        startX: (e.clientX - rootRect.left - offsetX) / zoom,
        startY: (e.clientY - rootRect.top - offsetY) / zoom,
        additive: e.shiftKey || e.metaKey || e.ctrlKey,
        initial: latest.current.value ?? [],
        last: (latest.current.value ?? []).join('\n'),
        started: false,
        frame: null,
        rect: null,
      };
      globalEventsTarget.addEventListener('mousemove', onMouseMove);
      globalEventsTarget.addEventListener('mouseup', onMouseUp);
      globalEventsTarget.addEventListener('keydown', onKeyDown);
    };

    root.addEventListener('mousedown', onMouseDown);

    return () => {
      root.removeEventListener('mousedown', onMouseDown);
      stop();
      drag = null;
    };
  }, [
    disabled, cursorMode, threshold, globalEventsTarget, getRoot, getContent,
    getView,
  ]);

  if (!box) {
    return null;
  }

  return (
    <div
      data-slot="infinite-canvas-marquee"
      aria-hidden="true"
      { ...rest }
      className={classNames(
        'j-infinite-canvas-marquee',
        'pointer-events-none absolute z-10 border border-ring bg-ring/10',
        className,
      )}
      style={{
        left: box.x,
        top: box.y,
        width: box.width,
        height: box.height,
        ...style,
      }}
    />
  );
};

InfiniteCanvasMarquee.displayName = 'InfiniteCanvas.Marquee';

export default InfiniteCanvasMarquee;
