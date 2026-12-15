import { createContext, use } from 'react';

export declare type AlertVariant =
  | 'default'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';

export declare interface AlertContextType {
  variant: AlertVariant;
  close(): void;
}

export const AlertContext = createContext<AlertContextType>({
  variant: 'default',
  close: () => {},
});

export const useAlert = () => use(AlertContext);
