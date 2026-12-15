import { createContext, use } from 'react';

export declare type ToastVariant =
  | 'default'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';

export const ToastContext = createContext<ToastVariant>('default');

export const useToastVariant = () => use(ToastContext);
