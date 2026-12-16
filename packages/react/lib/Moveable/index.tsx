import {
  type ComponentPropsWithRef,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useReducer,
} from 'react';
import { Slot } from '@radix-ui/react-slot';
import { mockState, classNames } from '@junipero/core';

export declare interface MoveableState {
  moving: boolean;
  deltaX: number;
  deltaY: number;
  mouseX: number;
  mouseY: number;
  startX: number;
  startY: number;
}

export declare type MoveableStrategy = 'transform' | 'position';

export declare interface MoveableProps extends ComponentPropsWithRef<'div'> {
  asChild?: boolean;
  x?: number;
  y?: number;
  transformScale?: number;
  strategy?: MoveableStrategy;
  disabled?: boolean;
  step?: number;
  onMoveStart?: (e: ReactMouseEvent<HTMLDivElement>) => void;
  onMove?: (state: MoveableState, e: MouseEvent) => void;
  onMoveEnd?: (state: MoveableState, e: MouseEvent) => void;
}

const Moveable = ({
  asChild,
  x,
  y,
  style,
  step = 1,
  transformScale = 1,
  strategy = 'transform',
  disabled = false,
  onMouseDown,
  onMoveStart,
  onMove,
  onMoveEnd,
  className,
  ...rest
}: MoveableProps) => {
  const Comp = asChild ? Slot : 'div';
  const [state, dispatch] = useReducer(mockState<MoveableState>, {
    moving: false,
    mouseX: 0,
    mouseY: 0,
    deltaX: Math.round((x || 0) / step) * step,
    deltaY: Math.round((y || 0) / step) * step,
    startX: 0,
    startY: 0,
  });

  useEffect(() => {
    dispatch({
      deltaX: Math.round((x || 0) / step) * step,
      deltaY: Math.round((y || 0) / step) * step,
    });
  }, [x, y, step]);

  const onMouseDown_ = useCallback((e: ReactMouseEvent<HTMLDivElement>) => {
    if (disabled) {
      onMouseDown?.(e);

      return;
    }

    dispatch({
      moving: true,
      mouseX: e.clientX,
      mouseY: e.clientY,
      startX: state.deltaX,
      startY: state.deltaY,
    });

    onMoveStart?.(e);
    onMouseDown?.(e);
  }, [disabled, state.deltaX, state.deltaY, onMoveStart, onMouseDown]);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!state.moving || disabled) {
      return;
    }

    const rawDeltaX = (e.clientX - state.mouseX +
      (state.startX * transformScale)) / transformScale;
    const rawDeltaY = (e.clientY - state.mouseY +
      (state.startY * transformScale)) / transformScale;

    state.deltaX = Math.round(rawDeltaX / step) * step;
    state.deltaY = Math.round(rawDeltaY / step) * step;

    dispatch({ deltaX: state.deltaX, deltaY: state.deltaY });
    onMove?.(state, e);
  }, [disabled, state, onMove, transformScale, step]);

  const onMouseUp = useCallback((e: MouseEvent) => {
    if (!state.moving || disabled) {
      return;
    }

    state.moving = false;
    state.mouseX = 0;
    state.mouseY = 0;
    state.startX = state.deltaX;
    state.startY = state.deltaY;

    dispatch({
      moving: false,
      mouseX: 0,
      mouseY: 0,
      startX: state.deltaX,
      startY: state.deltaY,
    });

    onMoveEnd?.(state, e);
  }, [disabled, state, onMoveEnd]);

  useEffect(() => {
    if (state.moving) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    } else {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [state.moving, onMouseMove, onMouseUp]);

  return (
    <Comp
      data-slot="moveable"
      data-moving={state.moving || undefined}
      data-disabled={disabled || undefined}
      { ...rest }
      className={classNames('j-moveable', className)}
      style={{
        ...style,
        ...strategy === 'position' ? {
          position: style?.position || 'relative',
          left: `${state.deltaX}px`,
          top: `${state.deltaY}px`,
        } : {
          transform: (style?.transform || '') +
            ` translate3d(${state.deltaX}px, ${state.deltaY}px, 0)`,
        },
      }}
      onMouseDown={onMouseDown_}
    />
  );
};

Moveable.displayName = 'Moveable';

export default Moveable;
