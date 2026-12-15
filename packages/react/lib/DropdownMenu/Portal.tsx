import {
  type DropdownMenuPortalProps as RadixDropdownMenuPortalProps,
  Portal,
} from '@radix-ui/react-dropdown-menu';
import { type PortalContainer, usePortalContainer } from '@junipero/hooks';

export declare interface DropdownMenuPortalProps
  extends Omit<RadixDropdownMenuPortalProps, 'container'> {
  container?: PortalContainer | null;
}

const DropdownMenuPortal = ({
  container,
  ...rest
}: DropdownMenuPortalProps) => {
  const portal = usePortalContainer(container);

  return portal.ready ? (
    <Portal { ...rest } container={portal.container} />
  ) : null;
};

DropdownMenuPortal.displayName = 'DropdownMenu.Portal';

export default DropdownMenuPortal;
