import {
  type MouseEvent,
  type ReactNode,
  createContext,
  use,
} from 'react';

import type { ToastRootProps } from '../Toast/Root';

export declare interface ToastObjectAction {
  altText: string;
  label: ReactNode;
  onClick?(e: MouseEvent<HTMLButtonElement>): void;
}

export declare interface ToastObject extends Omit<
  ToastRootProps,
  'title' | 'content' | 'children' | 'duration'
> {
  action?: ToastObjectAction;
  content?: ReactNode;
  dismissible?: boolean;
  duration?: number;
  icon?: ReactNode;
  index?: string | number;
  lifespan?: number;
  title?: ReactNode;
  onDismiss?(index?: string | number): void;
}

export declare interface ToastsContextType {
  toasts: ToastObject[];
  add(toast: ToastObject): void;
  dismiss(toast: ToastObject): void;
}

export const ToastsContext = createContext<ToastsContextType>({
  toasts: [],
  add: () => {},
  dismiss: () => {},
});

export const useToasts = () => use(ToastsContext);
