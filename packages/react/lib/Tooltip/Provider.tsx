import {
  type TooltipProviderProps as RadixTooltipProviderProps,
  Provider,
} from '@radix-ui/react-tooltip';

import { TooltipProviderContext } from './context';

export declare interface TooltipProviderProps
  extends RadixTooltipProviderProps {}

const TooltipProvider = ({
  delayDuration = 0,
  ...rest
}: TooltipProviderProps) => (
  <TooltipProviderContext value={true}>
    <Provider delayDuration={delayDuration} { ...rest } />
  </TooltipProviderContext>
);

TooltipProvider.displayName = 'Tooltip.Provider';

export default TooltipProvider;
