import {
  type DialogPortalProps as RadixDialogPortalProps,
  Portal,
} from '@radix-ui/react-dialog';
import { type PortalContainer, usePortalContainer } from '@junipero/hooks';

export declare interface DialogPortalProps
  extends Omit<RadixDialogPortalProps, 'container'> {
  container?: PortalContainer | null;
}

const DialogPortal = ({ container, ...rest }: DialogPortalProps) => {
  const portal = usePortalContainer(container);

  return portal.ready ? (
    <Portal { ...rest } container={portal.container} />
  ) : null;
};

DialogPortal.displayName = 'Dialog.Portal';

export default DialogPortal;
