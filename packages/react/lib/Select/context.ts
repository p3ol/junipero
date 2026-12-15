import { type RefObject, createContext, use } from 'react';

import type { useFieldState } from '../Field/useFieldState';

export declare interface SelectContextType {
  open: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  controlProps: ReturnType<typeof useFieldState>['controlProps'];
  page: number;
  setFocused(focused: boolean): void;
  setPage(page: number): void;
}

export const SelectContext = createContext<SelectContextType | null>(null);

export const useSelect = () => use(SelectContext);
