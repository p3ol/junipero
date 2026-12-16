import {
  type ComponentPropsWithRef,
  type DragEvent,
  useEffect,
  useState,
} from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

export declare type DraggingPositionType = 'before' | 'after';

export declare interface DroppableProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'onDrop' | 'onDragEnter' | 'onDragOver' | 'onDragLeave'
> {
  asChild?: boolean;
  disabled?: boolean;
  onDrop?(
    data: any,
    direction: DraggingPositionType,
    e: DragEvent<HTMLElement>
  ): void;
  onDragEnter?(e: DragEvent<HTMLElement>): void;
  onDragOver?(
    e: DragEvent<HTMLElement>,
    direction: DraggingPositionType
  ): void;
  onDragLeave?(e: DragEvent<HTMLElement>): void;
}

const Droppable = ({
  asChild,
  disabled = false,
  onDrop,
  onDragEnter,
  onDragOver,
  onDragLeave,
  className,
  ...rest
}: DroppableProps) => {
  const Comp = asChild ? Slot : 'div';
  const [dragging, setDragging] = useState(false);
  const [stack, setStack] = useState(0);
  const [draggingPos, setDraggingPos] = useState<DraggingPositionType>(null);

  useEffect(() => {
    if (stack <= 0) {
      setDragging(false);
    }
  }, [stack]);

  const onDragEnter_ = (e: DragEvent<HTMLElement>) => {
    if (disabled || e.defaultPrevented) {
      return;
    }

    onDragEnter?.(e);

    if (e.defaultPrevented) {
      return;
    }

    setStack(s => s + 1);
    setDragging(true);
  };

  const onDragLeave_ = (e: DragEvent<HTMLElement>) => {
    if (disabled || e.defaultPrevented) {
      return;
    }

    onDragLeave?.(e);

    if (e.defaultPrevented) {
      return;
    }

    setStack(s => s - 1);
    setDraggingPos(null);
  };

  const onDrop_ = (e: DragEvent<HTMLElement>) => {
    if (disabled || e.defaultPrevented) {
      return;
    }

    onDrop?.(JSON.parse(e.dataTransfer.getData('text')), draggingPos, e);

    if (e.defaultPrevented) {
      return;
    }

    setStack(0);
    setDragging(false);
    setDraggingPos(null);
    e.preventDefault();
  };

  const onDragOver_ = (e: DragEvent<HTMLElement>) => {
    if (disabled || e.defaultPrevented) {
      return;
    }

    const targetRect = e.currentTarget.getBoundingClientRect();
    const targetMiddleY = targetRect?.top + targetRect?.height / 2;
    let draggingPosition: DraggingPositionType;

    if (e.clientY >= targetMiddleY) {
      draggingPosition = 'after';
    } else if (e.clientY < targetMiddleY) {
      draggingPosition = 'before';
    }

    onDragOver?.(e, draggingPosition);

    if (e.defaultPrevented) {
      return;
    }

    setDraggingPos(draggingPosition);
    e.preventDefault();
  };

  return (
    <Comp
      data-slot="droppable"
      data-over={(!disabled && dragging) || undefined}
      data-position={(!disabled && dragging && draggingPos) || undefined}
      data-disabled={disabled || undefined}
      { ...rest }
      className={classNames('j-droppable', className)}
      onDragEnter={onDragEnter_}
      onDragLeave={onDragLeave_}
      onDrop={onDrop_}
      onDragOver={onDragOver_}
    />
  );
};

Droppable.displayName = 'Droppable';

export default Droppable;
