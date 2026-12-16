import { type CSSProperties, useCallback, useMemo } from 'react';
import { classNames } from '@junipero/core';

import type { GraphAnchor, GraphStore, GraphStoreKey } from './store';
import {
  type GraphEdgeType,
  getBoundsBox,
  getEdgePath,
  getOppositePosition,
} from './paths';
import { useGraphSelector } from './hooks';

export declare interface GraphConnectionLineProps {
  /** Path style of the line */
  type?: GraphEdgeType;
  className?: string;
}

const GraphConnectionLine = ({
  type = 'bezier',
  className,
}: GraphConnectionLineProps) => {
  const pending = useGraphSelector(
    ['connection'],
    useCallback((graph: GraphStore) => graph.connection, []),
  );
  const keys = useMemo<GraphStoreKey[]>(() => [
    'connection',
    'connection:cursor',
    ...(pending ? [`node:${pending.from.nodeId}` as const] : []),
    ...(pending?.hovered ? [`node:${pending.hovered.nodeId}` as const] : []),
  ], [pending]);

  const selector = useCallback((graph: GraphStore) => {
    const from = pending && graph.getAnchor(
      pending.from.nodeId,
      pending.from.handleId,
      pending.from.type,
    );

    if (!from) {
      return null;
    }

    const { hovered, hoveredValid } = pending;
    const to: GraphAnchor = (
      hovered && hoveredValid &&
      graph.getAnchor(hovered.nodeId, hovered.handleId, hovered.type)
    ) || { ...graph.cursor, position: getOppositePosition(from.position) };

    return getEdgePath(type, from, to);
  }, [type, pending]);

  const edge = useGraphSelector(keys, selector);

  const box = useMemo(() => edge && getBoundsBox(edge.bounds), [edge]);

  const style = useMemo<CSSProperties>(() => ({
    ...box,
    position: 'absolute',
    overflow: 'visible',
    pointerEvents: 'none',
  }), [box]);

  if (!edge) {
    return null;
  }

  return (
    <svg
      data-slot="graph-connection-line"
      data-type={type}
      className={classNames('j-graph-connection-line', 'z-3', className)}
      style={style}
      viewBox={`${box.left} ${box.top} ${box.width} ${box.height}`}
    >
      <path
        data-slot="graph-connection-line-path"
        className={classNames(
          'j-graph-connection-line-path',
          'stroke-foreground [stroke-width:1.5] [stroke-dasharray:5]',
        )}
        d={edge.path}
        fill="none"
      />
    </svg>
  );
};

GraphConnectionLine.displayName = 'Graph.ConnectionLine';

export default GraphConnectionLine;
