import { type RefObject, createContext, use } from 'react';
import { type OpenState } from '@junipero/hooks';

export declare type TooltipTriggerMode = 'hover' | 'click' | 'manual';

export declare interface TooltipContextType extends OpenState {
  trigger: TooltipTriggerMode;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export const TooltipContext = createContext<TooltipContextType | null>(null);

export const TooltipProviderContext = createContext(false);

export const useTooltip = () => use(TooltipContext);
