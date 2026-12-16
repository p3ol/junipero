import {
  type ComponentPropsWithRef,
  type DragEvent,
  useState,
} from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';
import { useTimeout } from '@junipero/hooks';

export declare interface DraggableProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'onDrag' | 'onDragStart' | 'onDragEnd'
> {
  asChild?: boolean;
  data?: any;
  disabled?: boolean;
  dragImage?: Element;
  dragImageOffset?: { x: number; y: number };
  onDrag?(e: DragEvent<HTMLElement>): void;
  onBeforeDragStart?(e: DragEvent<HTMLElement>): void;
  onDragStart?(e: DragEvent<HTMLElement>, target?: DOMRect): void;
  onDragEnd?(e: DragEvent<HTMLElement>): void;
}

const Draggable = ({
  asChild,
  dragImage,
  disabled = false,
  data = {},
  dragImageOffset = { x: 0, y: 0 },
  onDrag,
  onBeforeDragStart,
  onDragStart,
  onDragEnd,
  className,
  ...rest
}: DraggableProps) => {
  const Comp = asChild ? Slot : 'div';
  const [dragged, setDragged] = useState(false);
  const [dragAnimation, setDragAnimation] = useState(false);

  useTimeout(() => {
    if (dragAnimation) {
      setDragged(true);
      setDragAnimation(false);
    }
  }, 0, [dragAnimation]);

  const onDragStart_ = (e: DragEvent<HTMLElement>) => {
    if (disabled || e.defaultPrevented) {
      return;
    }

    onBeforeDragStart?.(e);

    if (e.defaultPrevented) {
      return;
    }

    onDragStart?.(e, e.currentTarget.getBoundingClientRect());

    if (e.defaultPrevented) {
      return;
    }

    try {
      e.dataTransfer.setData?.('text', JSON.stringify(data));

      if (dragImage) {
        e.dataTransfer.setDragImage(
          dragImage,
          dragImageOffset.x,
          dragImageOffset.y
        );
      }
    } catch {}

    setDragAnimation(true);
  };

  const onDragEnd_ = (e: DragEvent<HTMLElement>) => {
    if (disabled || e.defaultPrevented) {
      return;
    }

    onDragEnd?.(e);

    if (e.defaultPrevented) {
      return;
    }

    setDragged(false);
  };

  const onDrag_ = (e: DragEvent<HTMLElement>) => {
    if (disabled || e.defaultPrevented) {
      return;
    }

    onDrag?.(e);
  };

  return (
    <Comp
      data-slot="draggable"
      data-dragging={(!disabled && dragAnimation) || undefined}
      data-dragged={(!disabled && dragged) || undefined}
      data-disabled={disabled || undefined}
      { ...rest }
      className={classNames('j-draggable', className)}
      draggable={!disabled}
      onDragStart={onDragStart_}
      onDrag={onDrag_}
      onDragEnd={onDragEnd_}
    />
  );
};

Draggable.displayName = 'Draggable';

export default Draggable;
