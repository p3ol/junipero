import {
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from 'react';

import {
  type AlertObject,
  type AlertsContextType,
  AlertsContext,
} from './context';

export declare interface AlertsControlProps {
  alerts?: AlertObject[];
  children?: ReactNode;
  generateId?(alert: AlertObject): string | number;
}

const AlertsControl = ({
  alerts: alertsProp,
  children,
  generateId,
}: AlertsControlProps) => {
  const [alerts, setAlerts] = useState<AlertObject[]>(alertsProp ?? []);

  const add = useCallback((alert: AlertObject) => {
    alert.id ??= generateId?.(alert) ?? Math.random().toString(36).slice(2);

    setAlerts(a => a.concat(alert));
  }, [generateId]);

  const dismiss = useCallback((alert: AlertObject) => {
    setAlerts(a => a.filter(item => (
      item !== alert && (item.id === undefined || item.id !== alert.id)
    )));
  }, []);

  const context = useMemo<AlertsContextType>(() => ({
    alerts,
    add,
    dismiss,
  }), [alerts, add, dismiss]);

  return <AlertsContext value={context}>{ children }</AlertsContext>;
};

AlertsControl.displayName = 'AlertsControl';

export {
  type AlertObject,
  type AlertsContextType,
  AlertsContext,
  useAlerts,
} from './context';

export default AlertsControl;
