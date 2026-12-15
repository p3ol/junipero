import {
  type TooltipPortalProps as RadixTooltipPortalProps,
  Portal,
} from '@radix-ui/react-tooltip';
import { type PortalContainer, usePortalContainer } from '@junipero/hooks';

export declare interface TooltipPortalProps
  extends Omit<RadixTooltipPortalProps, 'container'> {
  container?: PortalContainer | null;
}

const TooltipPortal = ({ container, ...rest }: TooltipPortalProps) => {
  const portal = usePortalContainer(container);

  return portal.ready ? (
    <Portal { ...rest } container={portal.container} />
  ) : null;
};

TooltipPortal.displayName = 'Tooltip.Portal';

export default TooltipPortal;
