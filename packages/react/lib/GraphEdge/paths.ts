import type {
  GraphAnchor,
  GraphBounds,
  GraphBox,
  GraphHandlePosition,
  GraphPoint,
} from '../Graph/store';

export declare type GraphEdgeType = 'bezier' | 'straight' | 'step';

export declare interface GraphEdgePath {
  /** SVG path data, in canvas coordinates */
  path: string;
  /** Where to put the label (middle of the path), in canvas coordinates */
  labelX: number;
  labelY: number;
  /** Bounding box of the path (including control points) */
  bounds: GraphBounds;
}

export declare interface GraphEdgePathOptions {
  /** Bezier only: how much the curve bends when handles face away */
  curvature?: number;
  /** Step only: radius of the rounded corners */
  borderRadius?: number;
  /** Step only: distance edges go straight out of their handles before turning */
  offset?: number;
}

const getBounds = (points: GraphPoint[]): GraphBounds => ({
  minX: Math.min(...points.map(p => p.x)),
  minY: Math.min(...points.map(p => p.y)),
  maxX: Math.max(...points.map(p => p.x)),
  maxY: Math.max(...points.map(p => p.y)),
});

export const getBoundsBox = ({
  minX,
  minY,
  maxX,
  maxY,
}: GraphBounds): GraphBox => ({
  left: minX,
  top: minY,
  width: Math.max(maxX - minX, 1),
  height: Math.max(maxY - minY, 1),
});

const isHorizontal = (position: GraphHandlePosition) =>
  position === 'left' || position === 'right';

export const getOppositePosition = (
  position: GraphHandlePosition,
): GraphHandlePosition => {
  switch (position) {
    case 'top': return 'bottom';
    case 'right': return 'left';
    case 'bottom': return 'top';
    case 'left':
    default:
      return 'right';
  }
};

const getControlOffset = (distance: number, curvature: number) =>
  distance >= 0 ? 0.5 * distance : curvature * 25 * Math.sqrt(-distance);

const getControlPoint = (
  { x, y, position }: GraphAnchor,
  other: GraphPoint,
  curvature: number,
): GraphPoint => {
  switch (position) {
    case 'left':
      return { x: x - getControlOffset(x - other.x, curvature), y };
    case 'right':
      return { x: x + getControlOffset(other.x - x, curvature), y };
    case 'top':
      return { x, y: y - getControlOffset(y - other.y, curvature) };
    case 'bottom':
    default:
      return { x, y: y + getControlOffset(other.y - y, curvature) };
  }
};

export const getBezierPath = (
  source: GraphAnchor,
  target: GraphAnchor,
  { curvature = 0.25 }: GraphEdgePathOptions = {},
): GraphEdgePath => {
  const c1 = getControlPoint(source, target, curvature);
  const c2 = getControlPoint(target, source, curvature);

  return {
    path: `M${source.x},${source.y} ` +
      `C${c1.x},${c1.y} ${c2.x},${c2.y} ${target.x},${target.y}`,
    labelX: (source.x + 3 * c1.x + 3 * c2.x + target.x) / 8,
    labelY: (source.y + 3 * c1.y + 3 * c2.y + target.y) / 8,
    bounds: getBounds([source, c1, c2, target]),
  };
};

export const getStraightPath = (
  source: GraphPoint,
  target: GraphPoint,
): GraphEdgePath => ({
  path: `M${source.x},${source.y} L${target.x},${target.y}`,
  labelX: (source.x + target.x) / 2,
  labelY: (source.y + target.y) / 2,
  bounds: getBounds([source, target]),
});

const getRoundedPolyline = (points: GraphPoint[], radius: number) =>
  points.reduce((path, point, i) => {
    if (i === 0) {
      return `M${point.x},${point.y}`;
    }

    const prev = points[i - 1];
    const next = points[i + 1];

    if (!next || radius <= 0) {
      return `${path} L${point.x},${point.y}`;
    }

    const r = Math.min(
      radius,
      Math.hypot(point.x - prev.x, point.y - prev.y) / 2,
      Math.hypot(next.x - point.x, next.y - point.y) / 2,
    );
    const dirIn = {
      x: Math.sign(point.x - prev.x),
      y: Math.sign(point.y - prev.y),
    };
    const dirOut = {
      x: Math.sign(next.x - point.x),
      y: Math.sign(next.y - point.y),
    };

    return `${path} L${point.x - dirIn.x * r},${point.y - dirIn.y * r} ` +
      `Q${point.x},${point.y} ${point.x + dirOut.x * r},${point.y + dirOut.y * r}`;
  }, '');

const getDirection = (position: GraphHandlePosition): GraphPoint => {
  switch (position) {
    case 'top': return { x: 0, y: -1 };
    case 'bottom': return { x: 0, y: 1 };
    case 'left': return { x: -1, y: 0 };
    case 'right':
    default:
      return { x: 1, y: 0 };
  }
};

const dot = (from: GraphPoint, to: GraphPoint, direction: GraphPoint) =>
  (to.x - from.x) * direction.x + (to.y - from.y) * direction.y;

const isSamePoint = (a: GraphPoint, b: GraphPoint) =>
  a.x === b.x && a.y === b.y;

const isStraightThrough = (a: GraphPoint, b: GraphPoint, c: GraphPoint) =>
  ((a.x === b.x && b.x === c.x) || (a.y === b.y && b.y === c.y)) &&
  (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y) > 0;

const simplifyPolyline = (points: GraphPoint[]) => points
  .filter((point, i) => i === 0 || !isSamePoint(point, points[i - 1]))
  .filter((point, i, list) => (
    i === 0 || i === list.length - 1 ||
    !isStraightThrough(list[i - 1], point, list[i + 1])
  ));

const getPolylineMidpoint = (points: GraphPoint[]): GraphPoint => {
  const lengths = points.slice(1).map((point, i) => (
    Math.hypot(point.x - points[i].x, point.y - points[i].y)
  ));
  let remaining = lengths.reduce((total, length) => total + length, 0) / 2;

  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] && lengths[i] > 0) {
      const ratio = remaining / lengths[i];

      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * ratio,
        y: points[i].y + (points[i + 1].y - points[i].y) * ratio,
      };
    }

    remaining -= lengths[i];
  }

  return points[0];
};

export const getStepPath = (
  source: GraphAnchor,
  target: GraphAnchor,
  { borderRadius = 5, offset = 20 }: GraphEdgePathOptions = {},
): GraphEdgePath => {
  const sourceDir = getDirection(source.position);
  const targetDir = getDirection(target.position);
  const sourceOut = {
    x: source.x + sourceDir.x * offset,
    y: source.y + sourceDir.y * offset,
  };
  const targetOut = {
    x: target.x + targetDir.x * offset,
    y: target.y + targetDir.y * offset,
  };
  const nodes = [source.node, target.node].filter(Boolean);

  const getClearLine = (axis: 'x' | 'y') => {
    const other = axis === 'x' ? 'y' : 'x';
    const [min, max] = axis === 'x'
      ? ['minX', 'maxX'] as const
      : ['minY', 'maxY'] as const;
    const [otherMin, otherMax] = other === 'x'
      ? ['minX', 'maxX'] as const
      : ['minY', 'maxY'] as const;
    const from = Math.min(sourceOut[other], targetOut[other]);
    const to = Math.max(sourceOut[other], targetOut[other]);
    const crossed = nodes.filter(node => node[otherMin] < to && node[otherMax] > from);
    const value = (sourceOut[axis] + targetOut[axis]) / 2;

    if (crossed.some(node => value > node[min] && value < node[max])) {
      const before = Math.min(...crossed.map(node => node[min])) - offset;
      const after = Math.max(...crossed.map(node => node[max])) + offset;

      return value - before <= after - value ? before : after;
    }

    return value === sourceOut[axis] && value === targetOut[axis]
      ? value + offset
      : value;
  };

  const midX = getClearLine('x');
  const midY = getClearLine('y');

  const horizontalFirst = [{ x: targetOut.x, y: sourceOut.y }];
  const verticalFirst = [{ x: sourceOut.x, y: targetOut.y }];
  const splitX = [{ x: midX, y: sourceOut.y }, { x: midX, y: targetOut.y }];
  const splitY = [{ x: sourceOut.x, y: midY }, { x: targetOut.x, y: midY }];
  const singleBends = isHorizontal(source.position)
    ? [horizontalFirst, verticalFirst]
    : [verticalFirst, horizontalFirst];
  const doubleBends = isHorizontal(source.position)
    ? [splitX, splitY]
    : [splitY, splitX];
  const facing = sourceDir.x * targetDir.x + sourceDir.y * targetDir.y === -1;
  const candidates = facing
    ? [...doubleBends, ...singleBends]
    : [...singleBends, ...doubleBends];

  const bends = candidates.find(candidate => {
    const route = [sourceOut, ...candidate, targetOut];
    const first = route.find(point => !isSamePoint(point, sourceOut));
    const last = [...route].reverse()
      .find(point => !isSamePoint(point, targetOut));

    return (!first || dot(sourceOut, first, sourceDir) >= 0) &&
      (!last || dot(last, targetOut, targetDir) <= 0);
  }) ?? doubleBends[0];

  const points = simplifyPolyline([
    source,
    sourceOut,
    ...bends,
    targetOut,
    target,
  ]);
  const label = getPolylineMidpoint(points);

  return {
    path: getRoundedPolyline(points, borderRadius),
    labelX: label.x,
    labelY: label.y,
    bounds: getBounds(points),
  };
};

export const getEdgePath = (
  type: GraphEdgeType,
  source: GraphAnchor,
  target: GraphAnchor,
  options?: GraphEdgePathOptions,
): GraphEdgePath => {
  switch (type) {
    case 'straight':
      return getStraightPath(source, target);
    case 'step':
      return getStepPath(source, target, options);
    case 'bezier':
    default:
      return getBezierPath(source, target, options);
  }
};
