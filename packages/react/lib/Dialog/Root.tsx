import { type DialogProps, Root } from '@radix-ui/react-dialog';
import { useOpenState } from '@junipero/hooks';

import { DialogContext } from './context';

export declare interface DialogRootProps extends DialogProps {
  disabled?: boolean;
}

const DialogRoot = ({
  defaultOpen,
  disabled,
  open,
  onOpenChange,
  ...rest
}: DialogRootProps) => {
  const state = useOpenState({ defaultOpen, disabled, open, onOpenChange });

  return (
    <DialogContext value={state}>
      <Root
        { ...rest }
        open={state.opened}
        onOpenChange={state.setOpened}
      />
    </DialogContext>
  );
};

DialogRoot.displayName = 'Dialog.Root';

export default DialogRoot;
