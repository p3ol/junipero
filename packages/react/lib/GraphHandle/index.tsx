import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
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
  connectable?: boolean;
}

const GraphHandle = ({
  ref,
  id: idProp,
  type,
  position = type === 'source' ? 'right' : 'left',
  connectable = true,
  className,
  onPointerDown,
  ...rest
}: GraphHandleProps) => {
  const id = idProp ?? type;
  const graph = useGraph();
  const node = useGraphNode();
  const nodeId = node?.id;
  const innerRef = useRef<HTMLDivElement>(null);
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

    const pointerId = e.pointerId;

    const toGraphPoint = (evt: PointerEvent | ReactPointerEvent) =>
      graph.options.toGraphPoint(evt.clientX, evt.clientY);

    const onMove = (evt: PointerEvent) => {
      if (evt.pointerId === pointerId) {
        graph.moveConnection(toGraphPoint(evt));
      }
    };

    const onEnd = (evt: PointerEvent) => {
      if (evt.pointerId !== pointerId) {
        return;
      }

      globalThis.removeEventListener('pointermove', onMove);
      globalThis.removeEventListener('pointerup', onEnd);
      globalThis.removeEventListener('pointercancel', onEnd);

      if (evt.type === 'pointercancel') {
        graph.cancelConnection();
      } else {
        graph.endConnection(toGraphPoint(evt));
      }
    };

    globalThis.addEventListener('pointermove', onMove);
    globalThis.addEventListener('pointerup', onEnd);
    globalThis.addEventListener('pointercancel', onEnd);
    graph.startConnection(info, toGraphPoint(e));
  }, [onPointerDown, graph, nodeId, connectable, info]);

  return (
    <div
      { ...rest }
      ref={innerRef}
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
    />
  );
};

GraphHandle.displayName = 'GraphHandle';

export default GraphHandle;
