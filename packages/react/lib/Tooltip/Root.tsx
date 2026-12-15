import { use, useMemo, useRef } from 'react';
import { type TooltipProps, Root } from '@radix-ui/react-tooltip';
import { useOpenState } from '@junipero/hooks';

import {
  type TooltipContextType,
  type TooltipTriggerMode,
  TooltipContext,
  TooltipProviderContext,
} from './context';
import Provider from './Provider';

export declare interface TooltipRootProps extends TooltipProps {
  disabled?: boolean;
  trigger?: TooltipTriggerMode;
}

const TooltipRoot = ({
  defaultOpen,
  disabled,
  disableHoverableContent,
  open,
  trigger = 'hover',
  onOpenChange,
  ...rest
}: TooltipRootProps) => {
  const hasProvider = use(TooltipProviderContext);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const state = useOpenState({ defaultOpen, disabled, open, onOpenChange });

  const context = useMemo<TooltipContextType>(() => ({
    ...state,
    trigger,
    triggerRef,
  }), [state, trigger]);

  const root = (
    <TooltipContext value={context}>
      <Root
        { ...rest }
        disableHoverableContent={
          trigger === 'hover' ? disableHoverableContent : true
        }
        open={state.opened}
        onOpenChange={state.setOpened}
      />
    </TooltipContext>
  );

  return hasProvider ? root : <Provider>{ root }</Provider>;
};

TooltipRoot.displayName = 'Tooltip.Root';

export default TooltipRoot;
