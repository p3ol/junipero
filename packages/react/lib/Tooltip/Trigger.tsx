import type { ComponentPropsWithRef, SyntheticEvent } from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';
import { Trigger } from '@radix-ui/react-tooltip';

import { useTooltip } from './context';

export declare interface TooltipTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {}

const TooltipTrigger = ({
  ref,
  onBlur,
  onClick,
  onFocus,
  onPointerDown,
  onPointerLeave,
  onPointerMove,
  className,
  ...rest
}: TooltipTriggerProps) => {
  const tooltip = useTooltip();
  const mergedRef = useMergedRefs(ref, tooltip?.triggerRef);
  const hover = !tooltip || tooltip.trigger === 'hover';

  const guard = <E extends SyntheticEvent>(handler?: (e: E) => void) =>
    (e: E) => {
      handler?.(e);

      if (!hover) {
        e.preventDefault();
      }
    };

  return (
    <Trigger
      data-slot="tooltip-trigger"
      { ...rest }
      className={classNames('j-tooltip-trigger', className)}
      ref={mergedRef}
      onBlur={guard(onBlur)}
      onFocus={guard(onFocus)}
      onPointerDown={guard(onPointerDown)}
      onPointerLeave={guard(onPointerLeave)}
      onPointerMove={guard(onPointerMove)}
      onClick={e => {
        onClick?.(e);

        if (!hover) {
          e.preventDefault();
        }

        if (tooltip?.trigger === 'click') {
          tooltip.toggle();
        }
      }}
    />
  );
};

TooltipTrigger.displayName = 'Tooltip.Trigger';

export default TooltipTrigger;
