import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Arrow } from '@radix-ui/react-tooltip';

export declare interface TooltipArrowProps
  extends ComponentPropsWithRef<typeof Arrow> {}

const TooltipArrow = ({
  className,
  height = 5,
  width = 10,
  ...rest
}: TooltipArrowProps) => (
  <Arrow
    data-slot="tooltip-arrow"
    width={width}
    height={height}
    { ...rest }
    className={classNames('j-tooltip-arrow', 'fill-primary', className)}
  />
);

TooltipArrow.displayName = 'Tooltip.Arrow';

export default TooltipArrow;
