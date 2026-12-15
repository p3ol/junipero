import { type ReactNode, createContext, use } from 'react';

import type { AlertRootProps } from '../Alert/Root';
import type { AlertVariant } from '../Alert/context';

export declare interface AlertObject extends Omit<
  AlertRootProps,
  'id' | 'title' | 'content' | 'children' | 'index' | 'onDismiss'
> {
  id?: string | number;
  content?: ReactNode;
  dismissible?: boolean;
  duration?: number;
  icon?: ReactNode;
  title?: ReactNode;
  type?: AlertVariant;
  onDismiss?(index?: string | number): void;
}

export declare interface AlertsContextType {
  alerts: AlertObject[];
  add(alert: AlertObject): void;
  dismiss(alert: AlertObject): void;
}

export const AlertsContext = createContext<AlertsContextType>({
  alerts: [],
  add: () => {},
  dismiss: () => {},
});

export const useAlerts = () => use(AlertsContext);
