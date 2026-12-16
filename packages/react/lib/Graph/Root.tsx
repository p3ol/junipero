import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type Ref,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';

import type { GraphEdgeType } from './paths';
import {
  type GraphBounds,
  type GraphConnectEndParams,
  type GraphConnection,
  type GraphHandleInfo,
  type GraphPoint,
  GraphStore,
} from './store';
import { GraphContext } from './context';
import GraphConnectionLine from './ConnectionLine';

export declare interface GraphApi {
  store: GraphStore;
  getBounds: () => GraphBounds;
  toGraphPoint: (clientX: number, clientY: number) => GraphPoint;
}

export declare interface GraphRootProps extends ComponentPropsWithRef<'div'> {
  /**
   * Imperative access to the graph's store & helpers, from outside of the
   * graph (inside, use the `useGraph()` hook)
   */
  apiRef?: Ref<GraphApi>;
  /**
   * Automatically size & position the graph element to wrap all of its
   * nodes (e.g. so an InfiniteCanvas can fit it into view). Disable it to
   * size the element yourself, in which case nodes are positioned from its
   * top-left corner.
   */
  autoSize?: boolean;
  /** Path style of the line drawn while dragging a new connection */
  connectionLineType?: GraphEdgeType;
  /**
   * Distance (in graph pixels) around a handle within which a dragged
   * connection snaps to it, so handles don't need to be precisely targeted.
   * Set it to 0 to only snap when the pointer is right over a handle.
   */
  connectionRadius?: number;
  /**
   * Size of the hidden element used to find the graph's on-screen origin
   * & scale, whatever css transforms are applied to its parents
   */
  probeSize?: number;
  onConnect?: (connection: GraphConnection) => void;
  onConnectStart?: (from: GraphHandleInfo) => void;
  onConnectEnd?: (params: GraphConnectEndParams) => void;
  isValidConnection?: (connection: GraphConnection) => boolean;
}

const GraphRoot = ({
  ref,
  apiRef,
  className,
  style,
  children,
  autoSize = true,
  connectionLineType = 'bezier',
  connectionRadius = 20,
  probeSize = 100,
  onConnect,
  onConnectStart,
  onConnectEnd,
  isValidConnection,
  ...rest
}: GraphRootProps) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, innerRef);
  const contentRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const [store] = useState(() => new GraphStore());
  const styleRef = useRef(style);

  useLayoutEffect(() => {
    styleRef.current = style;
  }, [style]);

  const toGraphPoint = useCallback((clientX: number, clientY: number) => {
    const rect = probeRef.current?.getBoundingClientRect();
    const scaleX = (rect?.width || probeSize) / probeSize;
    const scaleY = (rect?.height || probeSize) / probeSize;

    return {
      x: (clientX - (rect?.left ?? 0)) / scaleX,
      y: (clientY - (rect?.top ?? 0)) / scaleY,
    };
  }, [probeSize]);

  const getBounds = useCallback(() => store.getBounds(), [store]);

  useLayoutEffect(() => {
    store.options = {
      toGraphPoint,
      connectionRadius,
      onConnect,
      onConnectStart,
      onConnectEnd,
      isValidConnection,
    };
  }, [
    store,
    toGraphPoint,
    connectionRadius,
    onConnect,
    onConnectStart,
    onConnectEnd,
    isValidConnection,
  ]);

  useImperativeHandle(apiRef, () => ({
    store,
    getBounds,
    toGraphPoint,
  }), [store, getBounds, toGraphPoint]);

  const applyBounds = useCallback(() => {
    const elmt = innerRef.current;
    const content = contentRef.current;

    if (!elmt || !content) {
      return;
    }

    const { minX, minY, maxX, maxY } = autoSize
      ? store.getBounds()
      : { minX: 0, minY: 0, maxX: 0, maxY: 0 };

    if (autoSize) {
      Object.assign(elmt.style, {
        left: `${minX}px`,
        top: `${minY}px`,
        width: `${maxX - minX}px`,
        height: `${maxY - minY}px`,
      });
    }

    Object.assign(content.style, { left: `${-minX}px`, top: `${-minY}px` });
  }, [store, autoSize]);

  useLayoutEffect(() => {
    const elmt = innerRef.current;

    applyBounds();

    if (!autoSize) {
      return;
    }

    const unsubscribe = store.subscribe(['nodes'], applyBounds);

    return () => {
      unsubscribe();
      ['left', 'top', 'width', 'height'].forEach(prop => {
        elmt?.style.removeProperty(prop);
      });
    };
  }, [store, autoSize, applyBounds]);

  useLayoutEffect(() => {
    const elmt = innerRef.current;

    if (autoSize || !elmt) {
      return;
    }

    (['left', 'top', 'width', 'height'] as const).forEach(prop => {
      const value = styleRef.current?.[prop];

      if (value !== undefined && value !== null) {
        elmt.style.setProperty(
          prop,
          typeof value === 'number' ? `${value}px` : String(value),
        );
      }
    });
  }, [autoSize]);

  const rootStyle = useMemo<CSSProperties>(() => ({
    position: 'relative',
    ...style,
  }), [style]);

  const probeStyle = useMemo<CSSProperties>(() => ({
    position: 'absolute',
    left: 0,
    top: 0,
    width: probeSize,
    height: probeSize,
    visibility: 'hidden',
    pointerEvents: 'none',
  }), [probeSize]);

  return (
    <GraphContext value={store}>
      <div
        data-slot="graph"
        data-auto-size={autoSize || undefined}
        { ...rest }
        ref={mergedRef}
        className={classNames('j-graph', 'isolate', className)}
        style={rootStyle}
      >
        <div
          ref={contentRef}
          data-slot="graph-content"
          className="j-graph-content"
          style={{ position: 'absolute' }}
        >
          <div
            ref={probeRef}
            data-slot="graph-probe"
            className="j-graph-probe"
            aria-hidden="true"
            style={probeStyle}
          />
          { children }
          <GraphConnectionLine type={connectionLineType} />
        </div>
      </div>
    </GraphContext>
  );
};

GraphRoot.displayName = 'Graph.Root';

export default GraphRoot;
