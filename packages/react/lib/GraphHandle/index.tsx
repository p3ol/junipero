import {
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { classNames } from '@junipero/core';

import type { JuniperoRef, SpecialComponentPropsWithRef } from '../types';
import type {
  GraphHandleInfo,
  GraphHandlePosition,
  GraphHandleType,
  GraphStore,
} from '../Graph/store';
import { useGraph, useGraphNode, useGraphSelector } from '../hooks';

export declare interface GraphHandleRef extends JuniperoRef {
  id: string;
  nodeId: string;
  type: GraphHandleType;
  innerRef: RefObject<HTMLDivElement | null>;
}

export declare interface GraphHandleProps extends Omit<
  SpecialComponentPropsWithRef<'div', GraphHandleRef>,
  'id'
> {
  /** Unique id inside its node, defaults to the handle's type */
  id?: string;
  /**
   * `source` handles start edges, `target` handles end them. A connection can
   * be dragged from either one, but always links a source to a target.
   */
  type: GraphHandleType;
  /** Side of the node the handle sits on, also gives the edges' direction */
  position?: GraphHandlePosition;
  /**
   * Whether connections can start from or end on this handle, with a pointer
   * or with the keyboard (Enter/Space on a handle starts a connection, on
   * another one ends it, Escape cancels it)
   */
  connectable?: boolean;
}

const GraphHandle = ({
  ref,
  id: idProp,
  type,
  position = type === 'source' ? 'right' : 'left',
  connectable = true,
  className,
  title,
  'aria-label': ariaLabel,
  onPointerDown,
  onKeyDown,
  onFocus,
  ...rest
}: GraphHandleProps) => {
  const id = idProp ?? type;
  const graph = useGraph();
  const node = useGraphNode();
  const nodeId = node?.id;
  const innerRef = useRef<HTMLDivElement>(null);
  const teardown = useRef<(() => void) | null>(null);
  const pending = useGraphSelector(
    ['connection'],
    useCallback((g: GraphStore) => g.connection, []),
  );

  useImperativeHandle(ref, () => ({
    id,
    nodeId,
    type,
    innerRef,
    isJunipero: true,
  }), [id, nodeId, type]);

  const measure = useCallback(() => {
    const elmt = innerRef.current;
    const nodeElmt = node?.innerRef.current;
    let x = 0;
    let y = 0;
    let current: HTMLElement | null = elmt;

    while (current && current !== nodeElmt) {
      x += current.offsetLeft;
      y += current.offsetTop;
      current = current.offsetParent as HTMLElement | null;
    }

    const width = elmt?.offsetWidth ?? 0;
    const height = elmt?.offsetHeight ?? 0;

    return { x: x + width / 2, y: y + height / 2, width, height };
  }, [node]);

  useLayoutEffect(() => {
    if (!graph || !nodeId) {
      return;
    }

    graph.setHandle(nodeId, id, { type, position, connectable, measure });

    return () => {
      graph.removeHandle(nodeId, id);
    };
  }, [graph, nodeId, id, type, position, connectable, measure]);

  useLayoutEffect(() => {
    if (graph && nodeId) {
      graph.measureHandle(nodeId, id);
    }
  // Purposefully not providing a dependency array to re-measure on every render
  });

  useEffect(() => () => {
    teardown.current?.();
  }, []);

  const info = useMemo<GraphHandleInfo>(() => ({
    nodeId,
    handleId: id,
    type,
  }), [nodeId, id, type]);

  const isOrigin = pending?.from.nodeId === nodeId &&
    pending?.from.handleId === id;
  const isHovered = pending?.hovered?.nodeId === nodeId &&
    pending?.hovered?.handleId === id;

  const onPointerDown_ = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e);

    if (!graph || !nodeId || !connectable || e.button !== 0) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    if (graph.connection?.pointerId !== undefined) {
      return;
    }

    const pointerId = e.pointerId;
    const isOwner = () => graph.connection?.pointerId === pointerId;

    const toGraphPoint = (evt: PointerEvent | ReactPointerEvent) =>
      graph.options.toGraphPoint(evt.clientX, evt.clientY);

    const onMove = (evt: PointerEvent) => {
      if (evt.pointerId === pointerId && isOwner()) {
        graph.moveConnection(toGraphPoint(evt));
      }
    };

    const onEnd = (evt: PointerEvent) => {
      if (evt.pointerId !== pointerId) {
        return;
      }

      teardown.current?.();

      if (!isOwner()) {
        return;
      }

      if (evt.type === 'pointercancel') {
        graph.cancelConnection();
      } else {
        graph.endConnection(toGraphPoint(evt));
      }
    };

    teardown.current?.();

    teardown.current = () => {
      globalThis.removeEventListener('pointermove', onMove);
      globalThis.removeEventListener('pointerup', onEnd);
      globalThis.removeEventListener('pointercancel', onEnd);
      teardown.current = null;
    };

    globalThis.addEventListener('pointermove', onMove);
    globalThis.addEventListener('pointerup', onEnd);
    globalThis.addEventListener('pointercancel', onEnd);
    graph.startConnection(info, toGraphPoint(e), pointerId);
  }, [onPointerDown, graph, nodeId, connectable, info]);

  const getAnchorPoint = useCallback(() => {
    const anchor = graph?.getAnchor(nodeId, id, type);

    return { x: anchor?.x ?? 0, y: anchor?.y ?? 0 };
  }, [graph, nodeId, id, type]);

  const onKeyDown_ = useCallback((e: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);

    if (!graph || !nodeId || !connectable || e.defaultPrevented) {
      return;
    }

    if (e.key === 'Escape' && graph.connection) {
      e.preventDefault();
      e.stopPropagation();
      graph.cancelConnection();

      return;
    }

    if (e.key !== 'Enter' && e.key !== ' ') {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    if (!graph.connection) {
      graph.startConnection(info, getAnchorPoint());
    } else if (isOrigin) {
      graph.cancelConnection();
    } else {
      graph.endConnection(getAnchorPoint(), info);
    }
  }, [onKeyDown, graph, nodeId, connectable, info, isOrigin, getAnchorPoint]);

  const onFocus_ = useCallback((e: ReactFocusEvent<HTMLDivElement>) => {
    onFocus?.(e);

    if (
      graph?.connection &&
      graph.connection.pointerId === undefined &&
      !isOrigin
    ) {
      graph.moveConnection(getAnchorPoint(), info);
    }
  }, [onFocus, graph, isOrigin, info, getAnchorPoint]);

  useEffect(() => {
    if (!isOrigin) {
      return;
    }

    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        teardown.current?.();
        graph?.cancelConnection();
      }
    };

    globalThis.addEventListener('keydown', onEscape);

    return () => {
      globalThis.removeEventListener('keydown', onEscape);
    };
  }, [isOrigin, graph]);

  return (
    <div
      { ...rest }
      ref={innerRef}
      role="button"
      tabIndex={connectable ? 0 : undefined}
      title={title}
      aria-label={ariaLabel ?? (title ? undefined : id)}
      aria-pressed={isOrigin}
      aria-disabled={!connectable || undefined}
      data-node-id={nodeId}
      data-handle-id={id}
      data-handle-type={type}
      className={classNames(
        'junipero graph-handle',
        type,
        position,
        {
          connectable,
          connecting: isOrigin,
          valid: isHovered && pending.hoveredValid,
          invalid: isHovered && !pending.hoveredValid,
        },
        className,
      )}
      onPointerDown={onPointerDown_}
      onKeyDown={onKeyDown_}
      onFocus={onFocus_}
    />
  );
};

GraphHandle.displayName = 'GraphHandle';

export default GraphHandle;
