import {
  type ComponentPropsWithRef,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { classNames, mockState } from '@junipero/core';
import { useMergedRefs, useTimeout } from '@junipero/hooks';

import {
  type InfiniteCanvasContextType,
  InfiniteCanvasContext,
} from './context';

export declare type InfiniteCanvasCursorMode =
  | 'default'
  | 'add'
  | 'pan';

export declare type InfiniteCanvasBackgroundPattern =
  | 'dot'
  | 'cross';

export declare interface InfiniteCanvasPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export declare interface InfiniteCanvasApi {
  readonly zoom: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly mouseX: number;
  readonly mouseY: number;
  fitIntoView: (transitionDuration?: number) => Promise<void>;
  setZoom: (newZoom: number, transitionDuration?: number) => Promise<void>;
  zoomIn: (transitionDuration?: number) => Promise<void>;
  zoomOut: (transitionDuration?: number) => Promise<void>;
  getCursorPosition: () => { x: number; y: number };
  panTo: (x: number, y: number, transitionDuration?: number) => Promise<void>;
  panAndZoomTo: (
    x: number,
    y: number,
    zoom: number,
    transitionDuration?: number
  ) => Promise<void>;
  centerOn: (
    elmt: HTMLElement,
    transitionDuration?: number
  ) => Promise<void>;
}

export declare interface InfiniteCanvasRootProps
  extends ComponentPropsWithRef<'div'> {
  apiRef?: Ref<InfiniteCanvasApi>;
  initialZoom?: number;
  initialOffsetX?: number;
  initialOffsetY?: number;
  minZoom?: number;
  maxZoom?: number;
  center?: boolean;
  centerMargin?: number;
  padding?: number | InfiniteCanvasPadding;
  cursorMode?: InfiniteCanvasCursorMode;
  fitAbsolute?: boolean;
  background?: {
    pattern?: InfiniteCanvasBackgroundPattern;
    patternId?: string;
    gap?: number;
    size?: number;
    fill?: string;
    opacity?: number;
  };
  overlay?: ReactNode;
  globalEventsTarget?: EventTarget;
  onZoom?: (zoom: number) => void;
  onPan?: (offsetX: number, offsetY: number) => void;
}

export declare interface InfiniteCanvasState {
  zoom: number;
  offsetX: number;
  offsetY: number;
  animate: number;
  panning: boolean;
}

export declare interface InfiniteCanvasView {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

const getContentTransform = ({ zoom, offsetX, offsetY }: InfiniteCanvasView) =>
  `translate3d(${offsetX}px, ${offsetY}px, 0) scale3d(${zoom}, ${zoom}, 1)`;

const getPatternTransform = (
  { zoom, offsetX, offsetY }: InfiniteCanvasView,
  size: number,
) => (
  `translate(${offsetX} ${offsetY}) scale(${zoom}) translate(${size} ${size})`
);

const InfiniteCanvasRoot = ({
  ref,
  apiRef,
  children,
  overlay,
  className,
  background,
  initialZoom,
  initialOffsetX,
  initialOffsetY,
  minZoom = 0.1,
  maxZoom = 10,
  center = initialZoom === undefined &&
    initialOffsetX === undefined &&
    initialOffsetY === undefined,
  centerMargin = 300,
  padding,
  cursorMode = 'default',
  fitAbsolute = true,
  globalEventsTarget = globalThis,
  onZoom,
  onPan,
  onMouseDown,
  ...rest
}: InfiniteCanvasRootProps) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, innerRef);
  const contentRef = useRef<HTMLDivElement>(null);
  const patternRef = useRef<SVGPatternElement>(null);
  const patternId = useId();
  const {
    gap = 20,
    size = 1,
    fill = 'currentColor',
    pattern = 'dot',
    patternId: customPatternId = patternId,
  } = background || {};
  const {
    top: paddingTop = 0,
    right: paddingRight = 0,
    bottom: paddingBottom = 0,
    left: paddingLeft = 0,
  } = typeof padding === 'number'
    ? { top: padding, right: padding, bottom: padding, left: padding }
    : padding || {};
  const view = useRef<InfiniteCanvasView>({
    zoom: initialZoom || 1,
    offsetX: initialOffsetX ?? 0,
    offsetY: initialOffsetY ?? 0,
  });
  const mouse = useRef({ x: 0, y: 0 });
  const panning = useRef({ active: false, startX: 0, startY: 0 });
  const cursor = useRef({ x: 0, y: 0 });
  const cursorListeners = useRef(new Set<() => void>());
  const frame = useRef(0);
  const commitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [state, dispatch] = useReducer(mockState<InfiniteCanvasState>, {
    zoom: view.current.zoom,
    offsetX: view.current.offsetX,
    offsetY: view.current.offsetY,
    animate: 0,
    panning: false,
  });

  useTimeout(() => {
    dispatch({ animate: 0 });
  }, state.animate, [state.animate], { enabled: state.animate > 0 });

  const onZoomRef = useRef(onZoom);
  onZoomRef.current = onZoom;
  const onPanRef = useRef(onPan);
  onPanRef.current = onPan;

  useEffect(() => {
    onZoomRef.current?.(state.zoom);
  }, [state.zoom]);

  useEffect(() => {
    onPanRef.current?.(state.offsetX, state.offsetY);
  }, [state.offsetX, state.offsetY]);

  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    clearTimeout(commitTimer.current);
  }, []);

  const notifyCursor = useCallback(() => {
    const { zoom, offsetX, offsetY } = view.current;
    const x = Math.round((mouse.current.x - offsetX) / zoom);
    const y = Math.round((mouse.current.y - offsetY) / zoom);

    if (x === cursor.current.x && y === cursor.current.y) {
      return;
    }

    cursor.current = { x, y };
    cursorListeners.current.forEach(listener => listener());
  }, []);

  const subscribeCursor = useCallback((listener: () => void) => {
    cursorListeners.current.add(listener);

    return () => {
      cursorListeners.current.delete(listener);
    };
  }, []);

  const getCursor = useCallback(() => cursor.current, []);

  const flushView = useCallback(() => {
    frame.current = 0;

    if (contentRef.current) {
      contentRef.current.style.transform = getContentTransform(view.current);
    }

    patternRef.current?.setAttribute(
      'patternTransform', getPatternTransform(view.current, size)
    );

    notifyCursor();
  }, [size, notifyCursor]);

  const scheduleFlush = useCallback(() => {
    if (!frame.current) {
      frame.current = requestAnimationFrame(flushView);
    }
  }, [flushView]);

  const commitView = useCallback((animate?: number) => {
    clearTimeout(commitTimer.current);

    const { zoom, offsetX, offsetY } = view.current;

    dispatch({
      zoom,
      offsetX,
      offsetY,
      ...animate !== undefined && { animate },
    });
  }, []);

  const scheduleCommit = useCallback(() => {
    clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => commitView(), 120);
  }, [commitView]);

  const moveTo = useCallback((
    next: Partial<InfiniteCanvasView>,
    animate: number,
  ) => {
    Object.assign(view.current, next);
    commitView(animate);
    notifyCursor();
  }, [commitView, notifyCursor]);

  const onWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const v = view.current;

    if (e.ctrlKey || e.metaKey) {
      const zoomFactor = Math.exp(-e.deltaY * 0.01);
      const newZoom = Math.max(minZoom, Math.min(maxZoom, v.zoom * zoomFactor));
      const rect = innerRef.current?.getBoundingClientRect();
      const mouseX = e.clientX - (rect?.left ?? 0);
      const mouseY = e.clientY - (rect?.top ?? 0);
      const contentX = (mouseX - v.offsetX) / v.zoom;
      const contentY = (mouseY - v.offsetY) / v.zoom;

      mouse.current = { x: mouseX, y: mouseY };

      v.zoom = newZoom;
      v.offsetX = mouseX - contentX * newZoom;
      v.offsetY = mouseY - contentY * newZoom;
    } else {
      v.offsetX -= e.deltaX;
      v.offsetY -= e.deltaY;
    }

    scheduleFlush();
    scheduleCommit();
  }, [minZoom, maxZoom, scheduleFlush, scheduleCommit]);

  useEffect(() => {
    const elmt = innerRef.current;
    elmt?.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      elmt?.removeEventListener('wheel', onWheel);
    };
  }, [onWheel]);

  const getContentBounds = useCallback(() => {
    if (!contentRef.current) {
      return null;
    }

    if (!fitAbsolute) {
      return {
        minX: 0,
        minY: 0,
        maxX: contentRef.current.scrollWidth,
        maxY: contentRef.current.scrollHeight,
      };
    }

    const elements = Array.from(contentRef.current.children) as
      HTMLElement[];

    if (!elements.length) {
      return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
    }

    return elements.reduce((bounds, el) => ({
      minX: Math.min(bounds.minX, el.offsetLeft),
      minY: Math.min(bounds.minY, el.offsetTop),
      maxX: Math.max(bounds.maxX, el.offsetLeft + el.offsetWidth),
      maxY: Math.max(bounds.maxY, el.offsetTop + el.offsetHeight),
    }), {
      minX: Infinity,
      minY: Infinity,
      maxX: -Infinity,
      maxY: -Infinity,
    });
  }, [fitAbsolute]);

  const getVisibleRect = useCallback(() => {
    if (!innerRef.current) {
      return null;
    }

    const rect = innerRef.current.getBoundingClientRect();
    const width = Math.max(rect.width - paddingLeft - paddingRight, 0);
    const height = Math.max(rect.height - paddingTop - paddingBottom, 0);

    return {
      width,
      height,
      centerX: paddingLeft + width / 2,
      centerY: paddingTop + height / 2,
    };
  }, [paddingTop, paddingRight, paddingBottom, paddingLeft]);

  const fitIntoView = useCallback(async (
    transitionDuration?: number,
  ): Promise<void> => {
    const bounds = getContentBounds();
    const visible = getVisibleRect();

    if (!visible || !bounds) {
      return;
    }

    const contentWidth = bounds.maxX - bounds.minX;
    const contentHeight = bounds.maxY - bounds.minY;
    const contentCenterX = (bounds.minX + bounds.maxX) / 2;
    const contentCenterY = (bounds.minY + bounds.maxY) / 2;
    const zoomX = visible.width === 0 || contentWidth === 0
      ? 1 : visible.width / (contentWidth + centerMargin * 2);
    const zoomY = visible.height === 0 || contentHeight === 0
      ? 1 : visible.height / (contentHeight + centerMargin * 2);
    const newZoom = Math.max(Math.min(zoomX, zoomY, maxZoom), minZoom);
    const animate = transitionDuration ?? 100;

    moveTo({
      zoom: newZoom,
      offsetX: visible.centerX - contentCenterX * newZoom,
      offsetY: visible.centerY - contentCenterY * newZoom,
    }, animate);

    if (animate > 0) {
      return new Promise(resolve => {
        setTimeout(resolve, animate);
      });
    }
  }, [
    minZoom, maxZoom, centerMargin, getContentBounds, getVisibleRect, moveTo,
  ]);

  useLayoutEffect(() => {
    if (!center) {
      return;
    }

    fitIntoView(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setZoom = useCallback(async (
    newZoom: number,
    transitionDuration?: number
  ): Promise<void> => {
    const visible = getVisibleRect();

    if (!visible) {
      return;
    }

    const newZoomClamped = Math.max(Math.min(newZoom, maxZoom), minZoom);
    const { zoom, offsetX, offsetY } = view.current;
    const centerContentX = (visible.centerX - offsetX) / zoom;
    const centerContentY = (visible.centerY - offsetY) / zoom;
    const animate = transitionDuration ?? 100;

    moveTo({
      zoom: newZoomClamped,
      offsetX: visible.centerX - centerContentX * newZoomClamped,
      offsetY: visible.centerY - centerContentY * newZoomClamped,
    }, animate);

    if (animate > 0) {
      return new Promise(resolve => {
        setTimeout(resolve, animate);
      });
    }
  }, [minZoom, maxZoom, getVisibleRect, moveTo]);

  const zoomIn = useCallback((transitionDuration?: number) => (
    setZoom((view.current.zoom || 1) * 1.2, transitionDuration)
  ), [setZoom]);

  const zoomOut = useCallback((transitionDuration?: number) => (
    setZoom((view.current.zoom || 1) / 1.2, transitionDuration)
  ), [setZoom]);

  const getCursorPosition = useCallback(() => {
    if (!innerRef.current) {
      return { x: 0, y: 0 };
    }

    const { zoom, offsetX, offsetY } = view.current;

    return {
      x: Math.round((mouse.current.x - offsetX) / zoom),
      y: Math.round((mouse.current.y - offsetY) / zoom),
    };
  }, []);

  const panTo = useCallback(async (
    x: number,
    y: number,
    transitionDuration?: number
  ): Promise<void> => {
    const visible = getVisibleRect();

    if (!visible || !contentRef.current) {
      return;
    }

    const animate = transitionDuration ?? 100;

    moveTo({
      offsetX: visible.centerX - x * view.current.zoom,
      offsetY: visible.centerY - y * view.current.zoom,
    }, animate);

    if (animate > 0) {
      return new Promise(resolve => {
        setTimeout(resolve, animate);
      });
    }
  }, [getVisibleRect, moveTo]);

  const panAndZoomTo = useCallback(async (
    x: number,
    y: number,
    newZoom: number,
    transitionDuration?: number
  ): Promise<void> => {
    const visible = getVisibleRect();

    if (!visible || !contentRef.current) {
      return;
    }

    const newZoomClamped = Math.max(Math.min(newZoom, maxZoom), minZoom);
    const animate = transitionDuration ?? 100;

    moveTo({
      zoom: newZoomClamped,
      offsetX: visible.centerX - x * newZoomClamped,
      offsetY: visible.centerY - y * newZoomClamped,
    }, animate);

    if (animate > 0) {
      return new Promise(resolve => {
        setTimeout(resolve, animate);
      });
    }
  }, [minZoom, maxZoom, getVisibleRect, moveTo]);

  const getElementBounds = useCallback((elmt: HTMLElement) => {
    if (!contentRef.current || !elmt) {
      return null;
    }

    let x = 0;
    let y = 0;
    let node: HTMLElement | null = elmt;

    while (node && node !== contentRef.current) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }

    return {
      minX: x,
      minY: y,
      maxX: x + elmt.offsetWidth,
      maxY: y + elmt.offsetHeight,
    };
  }, []);

  const centerOn = useCallback(async (
    elmt: HTMLElement,
    transitionDuration?: number,
  ): Promise<void> => {
    const bounds = elmt && getElementBounds(elmt);
    const visible = getVisibleRect();

    if (!visible || !bounds) {
      return;
    }

    const elWidth = bounds.maxX - bounds.minX;
    const elHeight = bounds.maxY - bounds.minY;
    const elCenterX = (bounds.minX + bounds.maxX) / 2;
    const elCenterY = (bounds.minY + bounds.maxY) / 2;
    const zoomX = visible.width === 0 || elWidth === 0
      ? 1 : visible.width / (elWidth + centerMargin * 2);
    const zoomY = visible.height === 0 || elHeight === 0
      ? 1 : visible.height / (elHeight + centerMargin * 2);
    const newZoom = Math.max(Math.min(zoomX, zoomY, maxZoom), minZoom);
    const animate = transitionDuration ?? 100;

    moveTo({
      zoom: newZoom,
      offsetX: visible.centerX - elCenterX * newZoom,
      offsetY: visible.centerY - elCenterY * newZoom,
    }, animate);

    if (animate > 0) {
      return new Promise(resolve => {
        setTimeout(resolve, animate);
      });
    }
  }, [
    minZoom, maxZoom, centerMargin, getElementBounds, getVisibleRect, moveTo,
  ]);

  useImperativeHandle(apiRef, () => ({
    get zoom () { return view.current.zoom; },
    get offsetX () { return view.current.offsetX; },
    get offsetY () { return view.current.offsetY; },
    get mouseX () { return mouse.current.x; },
    get mouseY () { return mouse.current.y; },
    fitIntoView,
    setZoom,
    zoomIn,
    zoomOut,
    getCursorPosition,
    panTo,
    panAndZoomTo,
    centerOn,
  }), [
    fitIntoView, setZoom, zoomIn, zoomOut, getCursorPosition, panTo,
    panAndZoomTo, centerOn,
  ]);

  const getRoot = useCallback(() => innerRef.current, []);
  const getContent = useCallback(() => contentRef.current, []);
  const getView = useCallback(() => ({ ...view.current }), []);

  const context = useMemo((): InfiniteCanvasContextType => ({
    cursorMode,
    globalEventsTarget,
    zoom: state.zoom,
    offsetX: state.offsetX,
    offsetY: state.offsetY,
    subscribeCursor,
    getCursor,
    getRoot,
    getContent,
    getView,
    fitIntoView,
    panTo,
    panAndZoomTo,
    centerOn,
    setZoom,
    zoomIn,
    zoomOut,
  }), [
    cursorMode, globalEventsTarget, state.zoom, state.offsetX, state.offsetY,
    subscribeCursor, getCursor, getRoot, getContent, getView, fitIntoView,
    setZoom, zoomIn, zoomOut, panTo, panAndZoomTo, centerOn,
  ]);

  const onMouseDown_ = (e: ReactMouseEvent<HTMLDivElement>) => {
    onMouseDown?.(e);

    if (cursorMode !== 'pan') {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    panning.current = { active: true, startX: e.clientX, startY: e.clientY };
    dispatch({ panning: true });
  };

  const onMouseMove = useCallback((e: MouseEvent) => {
    const rect = innerRef.current?.getBoundingClientRect();

    mouse.current = {
      x: e.clientX - (rect?.left ?? 0),
      y: e.clientY - (rect?.top ?? 0),
    };

    if (!panning.current.active || cursorMode !== 'pan') {
      notifyCursor();

      return;
    }

    view.current.offsetX += e.clientX - panning.current.startX;
    view.current.offsetY += e.clientY - panning.current.startY;
    panning.current.startX = e.clientX;
    panning.current.startY = e.clientY;

    scheduleFlush();
    scheduleCommit();
  }, [cursorMode, notifyCursor, scheduleFlush, scheduleCommit]);

  const onMouseUp = useCallback(() => {
    if (!panning.current.active || cursorMode !== 'pan') {
      return;
    }

    panning.current = { active: false, startX: 0, startY: 0 };
    dispatch({ panning: false });
    commitView();
  }, [cursorMode, commitView]);

  useEffect(() => {
    if (['pan', 'add'].includes(cursorMode)) {
      globalEventsTarget.addEventListener('mousemove', onMouseMove);
      globalEventsTarget.addEventListener('mouseup', onMouseUp);
    }

    return () => {
      globalEventsTarget.removeEventListener('mousemove', onMouseMove);
      globalEventsTarget.removeEventListener('mouseup', onMouseUp);
    };
  }, [
    onMouseMove, onMouseUp,
    globalEventsTarget, cursorMode,
  ]);

  return (
    <InfiniteCanvasContext value={context}>
      <div
        data-slot="infinite-canvas"
        data-cursor-mode={cursorMode}
        data-panning={state.panning || undefined}
        { ...rest }
        ref={mergedRef}
        className={classNames(
          'j-infinite-canvas',
          'relative isolate overflow-hidden',
          cursorMode === 'pan' &&
            (state.panning ? 'cursor-grabbing' : 'cursor-grab'),
          className,
        )}
        onMouseDown={onMouseDown_}
      >
        <div
          ref={contentRef}
          data-slot="infinite-canvas-content"
          className={classNames(
            'j-infinite-canvas-content',
            'relative z-1 h-fit w-fit overflow-visible',
            cursorMode === 'pan' && 'pointer-events-none select-none',
          )}
          style={{
            transform: getContentTransform(view.current),
            transformOrigin: '0 0',
            ...state.animate > 0 && {
              transition: `transform ${state.animate}ms ease-in-out`,
            },
          }}
        >
          { children }
        </div>

        { overlay }

        <svg
          data-slot="infinite-canvas-background"
          aria-hidden="true"
          className={classNames(
            'j-infinite-canvas-background',
            'pointer-events-none absolute inset-0 z-0 size-full',
            'text-border',
          )}
        >
          <pattern
            ref={patternRef}
            id={customPatternId}
            patternUnits="userSpaceOnUse"
            width={gap}
            height={gap}
            patternTransform={getPatternTransform(view.current, size)}
          >
            { pattern === 'cross' ? (
              <>
                <line
                  x1={size * 2}
                  y1="0"
                  x2={size * 2}
                  y2={size * 4}
                  stroke={fill}
                  strokeWidth={size / 4}
                />
                <line
                  x1="0"
                  y1={size * 2}
                  x2={size * 4}
                  y2={size * 2}
                  stroke={fill}
                  strokeWidth={size / 4}
                />
              </>
            ) : (
              <circle
                cx={size}
                cy={size}
                r={size}
                fill={fill}
              />
            ) }
          </pattern>

          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill={`url(#${customPatternId})`}
          />
        </svg>
      </div>
    </InfiniteCanvasContext>
  );
};

InfiniteCanvasRoot.displayName = 'InfiniteCanvas.Root';

export default InfiniteCanvasRoot;
