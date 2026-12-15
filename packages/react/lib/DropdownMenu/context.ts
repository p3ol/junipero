import { createContext, use } from 'react';
import { type OpenState } from '@junipero/hooks';

export declare type DropdownMenuTriggerMode = 'click' | 'hover' | 'manual';

export declare interface DropdownMenuContextType extends OpenState {
  trigger: DropdownMenuTriggerMode;
  onHoverStart(): void;
  onHoverEnd(): void;
}

export const DropdownMenuContext =
  createContext<DropdownMenuContextType | null>(null);

export const useDropdownMenu = () => use(DropdownMenuContext);
