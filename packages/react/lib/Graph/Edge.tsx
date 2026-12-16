import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
  useId,
  useMemo,
} from 'react';
import { classNames } from '@junipero/core';

import { type GraphEdgeType, getBoundsBox, getEdgePath } from './paths';
import { useGraphEdgeAnchors } from './hooks';

export declare type GraphEdgeLineStyle = 'solid' | 'dashed' | 'dotted';

export declare interface GraphEdgeProps extends Omit<
  ComponentPropsWithRef<'svg'>,
  'type'
> {
  /** Id of the node this edge starts from */
  source: string;
  /** Id of the source node's handle, defaults to its first source handle */
  sourceHandle?: string;
  /** Id of the node this edge ends on */
  target: string;
  /** Id of the target node's handle, defaults to its first target handle */
  targetHandle?: string;
  type?: GraphEdgeType;
  /**
   * Stroke pattern of the edge. For custom patterns, set the
   * `--stroke-dasharray`, `--stroke-linecap` & `--stroke-width` css
   * variables on the edge (e.g. through `style`). Its color can also be
   * changed with the `--stroke-color` css variable.
   */
  lineStyle?: GraphEdgeLineStyle;
  /** Bezier only: how much the curve bends when handles face away */
  curvature?: number;
  /** Step only: radius of the rounded corners */
  borderRadius?: number;
  /**
   * Step only: distance the edge goes straight out of its handles before
   * turning
   */
  offset?: number;
  label?: ReactNode;
  animated?: boolean;
  selected?: boolean;
  /** Draw an arrow at the target end of the edge */
  arrow?: boolean;
  /** Width & height of the arrow, in graph pixels */
  arrowSize?: number;
  /** Width of the invisible stroke used to make the edge easier to click */
  interactionWidth?: number;
}

const GraphEdge = ({
  source,
  sourceHandle,
  target,
  targetHandle,
  type = 'bezier',
  lineStyle = 'solid',
  curvature,
  borderRadius,
  offset,
  label,
  animated = false,
  selected = false,
  arrow = false,
  arrowSize = 10,
  interactionWidth = 20,
  className,
  style,
  ...rest
}: GraphEdgeProps) => {
  const markerId = useId();
  const anchors = useGraphEdgeAnchors({
    source,
    sourceHandle,
    target,
    targetHandle,
  });

  const edge = useMemo(() => (
    anchors.source && anchors.target
      ? getEdgePath(type, anchors.source, anchors.target, {
        curvature,
        borderRadius,
        offset,
      })
      : null
  ), [anchors, type, curvature, borderRadius, offset]);

  const box = useMemo(() => edge && getBoundsBox(edge.bounds), [edge]);

  const svgStyle = useMemo<CSSProperties>(() => ({
    ...style,
    ...box,
    position: 'absolute',
    overflow: 'visible',
  }), [style, box]);

  const labelStyle = useMemo<CSSProperties>(() => edge && ({
    position: 'absolute',
    left: edge.labelX,
    top: edge.labelY,
    transform: 'translate(-50%, -50%)',
  }), [edge]);

  if (!edge) {
    return null;
  }

  return (
    <>
      <svg
        data-slot="graph-edge"
        data-source={source}
        data-target={target}
        data-type={type}
        data-line-style={lineStyle}
        data-animated={animated || undefined}
        data-selected={selected || undefined}
        { ...rest }
        className={classNames(
          'j-graph-edge',
          'pointer-events-none z-0',
          selected
            ? '[--stroke-color:var(--color-foreground)]'
            : '[--stroke-color:var(--color-muted-foreground)] ' +
              'hover:[--stroke-color:var(--color-foreground)]',
          lineStyle === 'dotted'
            ? '[--stroke-width:2] [--stroke-linecap:round]'
            : '[--stroke-width:1.5] [--stroke-linecap:butt]',
          {
            solid: animated
              ? '[--stroke-dasharray:5]'
              : '[--stroke-dasharray:none]',
            dashed: '[--stroke-dasharray:6_4]',
            dotted: '[--stroke-dasharray:0_5]',
          }[lineStyle],
          className,
        )}
        style={svgStyle}
        viewBox={`${box.left} ${box.top} ${box.width} ${box.height}`}
      >
        { arrow && (
          <defs>
            <marker
              id={markerId}
              data-slot="graph-edge-arrow"
              className="j-graph-edge-arrow"
              viewBox="0 0 10 10"
              refX={10}
              refY={5}
              markerWidth={arrowSize}
              markerHeight={arrowSize}
              markerUnits="userSpaceOnUse"
              orient="auto-start-reverse"
            >
              <path
                d="M0,0 L10,5 L0,10 z"
                className="fill-(--stroke-color) transition-[fill]"
              />
            </marker>
          </defs>
        ) }
        <path
          data-slot="graph-edge-path"
          d={edge.path}
          fill="none"
          markerEnd={arrow ? `url(#${markerId})` : undefined}
          className={classNames(
            'j-graph-edge-path',
            'stroke-(--stroke-color) [stroke-width:var(--stroke-width)]',
            '[stroke-dasharray:var(--stroke-dasharray)]',
            '[stroke-linecap:var(--stroke-linecap)] transition-[stroke]',
          )}
        >
          { animated && (
            <animate
              attributeName="stroke-dashoffset"
              from="10"
              to="0"
              dur="0.5s"
              repeatCount="indefinite"
            />
          ) }
        </path>
        { interactionWidth > 0 && (
          <path
            data-slot="graph-edge-interaction"
            d={edge.path}
            fill="none"
            stroke="transparent"
            strokeWidth={interactionWidth}
            className="j-graph-edge-interaction cursor-pointer [pointer-events:stroke]"
          />
        ) }
      </svg>

      { label !== undefined && label !== null && typeof label !== 'boolean' && (
        <div
          data-slot="graph-edge-label"
          data-selected={selected || undefined}
          className={classNames(
            'j-graph-edge-label',
            'z-1 rounded-md border bg-card px-2 py-0.5 text-xs',
            'whitespace-nowrap text-card-foreground',
            selected ? 'border-foreground' : 'border-border',
          )}
          style={labelStyle}
        >
          { label }
        </div>
      ) }
    </>
  );
};

GraphEdge.displayName = 'Graph.Edge';

export default GraphEdge;
