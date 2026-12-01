import { type CSSProperties, useCallback, useMemo } from 'react';

import type { GraphAnchor, GraphStore } from './store';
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
  const selector = useCallback((graph: GraphStore) => {
    const pending = graph.connection;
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
  }, [type]);

  const edge = useGraphSelector(['connection', 'connection:cursor'], selector);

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
