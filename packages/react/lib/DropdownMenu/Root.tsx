import { useCallback, useEffect, useMemo, useRef } from 'react';
import { type DropdownMenuProps, Root } from '@radix-ui/react-dropdown-menu';
import { useOpenState } from '@junipero/hooks';

import {
  type DropdownMenuContextType,
  type DropdownMenuTriggerMode,
  DropdownMenuContext,
} from './context';

export declare interface DropdownMenuRootProps extends DropdownMenuProps {
  closeDelay?: number;
  disabled?: boolean;
  trigger?: DropdownMenuTriggerMode;
}

const DropdownMenuRoot = ({
  closeDelay = 100,
  defaultOpen,
  disabled,
  modal,
  open,
  trigger = 'click',
  onOpenChange,
  ...rest
}: DropdownMenuRootProps) => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const state = useOpenState({ defaultOpen, disabled, open, onOpenChange });
  const { setOpened } = state;

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const onHoverStart = useCallback(() => {
    clearTimeout(timeoutRef.current);
    setOpened(true);
  }, [setOpened]);

  const onHoverEnd = useCallback(() => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpened(false), closeDelay);
  }, [setOpened, closeDelay]);

  const context = useMemo<DropdownMenuContextType>(() => ({
    ...state,
    trigger,
    onHoverStart,
    onHoverEnd,
  }), [state, trigger, onHoverStart, onHoverEnd]);

  return (
    <DropdownMenuContext value={context}>
      <Root
        { ...rest }
        modal={modal ?? trigger !== 'hover'}
        open={state.opened}
        onOpenChange={setOpened}
      />
    </DropdownMenuContext>
  );
};

DropdownMenuRoot.displayName = 'DropdownMenu.Root';

export default DropdownMenuRoot;
