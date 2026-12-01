import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { classNames } from '@junipero/core';

import type { JuniperoRef, SpecialComponentPropsWithRef } from '../types';
import { useGraphEdgeAnchors } from '../hooks';
import { type GraphEdgeType, getBoundsBox, getEdgePath } from './paths';

export declare type GraphEdgeLineStyle = 'solid' | 'dashed' | 'dotted';

export declare interface GraphEdgeRef extends JuniperoRef {
  innerRef: RefObject<SVGSVGElement | null>;
}

export declare interface GraphEdgeProps extends Omit<
  SpecialComponentPropsWithRef<'svg', GraphEdgeRef>,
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
   * variables on the edge (e.g. through `style` or `className`).
   */
  lineStyle?: GraphEdgeLineStyle;
  /** Bezier only: how much the curve bends when handles face away */
  curvature?: number;
  /** Step only: radius of the rounded corners */
  borderRadius?: number;
  /** Step only: distance the edge goes straight out of its handles before turning */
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
  ref,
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
  const innerRef = useRef<SVGSVGElement>(null);
  const markerId = useId();
  const anchors = useGraphEdgeAnchors({
    source,
    sourceHandle,
    target,
    targetHandle,
  });

  useImperativeHandle(ref, () => ({
    innerRef,
    isJunipero: true,
  }), []);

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
        { ...rest }
        ref={innerRef}
        data-source={source}
        data-target={target}
        className={classNames(
          'junipero graph-edge',
          type,
          lineStyle,
          { animated, selected },
          className,
        )}
        style={svgStyle}
        viewBox={`${box.left} ${box.top} ${box.width} ${box.height}`}
      >
        { arrow && (
          <defs>
            <marker
              id={markerId}
              className="graph-edge-arrow"
              viewBox="0 0 10 10"
              refX={10}
              refY={5}
              markerWidth={arrowSize}
              markerHeight={arrowSize}
              markerUnits="userSpaceOnUse"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" />
            </marker>
          </defs>
        ) }
        <path
          className="graph-edge-path"
          d={edge.path}
          fill="none"
          markerEnd={arrow ? `url(#${markerId})` : undefined}
        />
        { interactionWidth > 0 && (
          <path
            className="graph-edge-interaction"
            d={edge.path}
            fill="none"
            stroke="transparent"
            strokeWidth={interactionWidth}
          />
        ) }
      </svg>

      { label !== undefined && label !== null && typeof label !== 'boolean' && (
        <div
          className={classNames('junipero graph-edge-label', { selected })}
          style={labelStyle}
        >
          { label }
        </div>
      ) }
    </>
  );
};

GraphEdge.displayName = 'GraphEdge';

export default GraphEdge;
