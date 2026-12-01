import { type CSSProperties, useCallback, useMemo } from 'react';

import type { GraphAnchor, GraphStore, GraphStoreKey } from './store';
import {
  type GraphEdgeType,
  getBoundsBox,
  getEdgePath,
  getOppositePosition,
} from '../GraphEdge/paths';
import { useGraphSelector } from '../hooks';

export declare interface GraphConnectionLineProps {
  /** Path style of the line */
  type?: GraphEdgeType;
}

const GraphConnectionLine = ({ type = 'bezier' }: GraphConnectionLineProps) => {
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
      className="junipero graph-connection-line"
      style={style}
      viewBox={`${box.left} ${box.top} ${box.width} ${box.height}`}
    >
      <path className="graph-connection-line-path" d={edge.path} fill="none" />
    </svg>
  );
};

GraphConnectionLine.displayName = 'GraphConnectionLine';

export default GraphConnectionLine;
