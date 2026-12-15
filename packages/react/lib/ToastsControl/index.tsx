import { useCallback, useMemo, useState } from 'react';
import { type ToastProviderProps, Provider } from '@radix-ui/react-toast';

import {
  type ToastObject,
  type ToastsContextType,
  ToastsContext,
} from './context';

export declare interface ToastsControlProps extends ToastProviderProps {
  toasts?: ToastObject[];
  generateId?(toast: ToastObject): string | number;
}

const ToastsControl = ({
  toasts: toastsProp,
  generateId,
  ...rest
}: ToastsControlProps) => {
  const [toasts, setToasts] = useState<ToastObject[]>(toastsProp ?? []);

  const add = useCallback((toast: ToastObject) => {
    toast.index ??= generateId?.(toast) ??
      Math.random().toString(36).slice(2);

    setToasts(t => t.concat(toast));
  }, [generateId]);

  const dismiss = useCallback((toast: ToastObject) => {
    setToasts(t => t.filter(item => (
      item !== toast && (item.index === undefined || item.index !== toast.index)
    )));
  }, []);

  const context = useMemo<ToastsContextType>(() => ({
    toasts,
    add,
    dismiss,
  }), [toasts, add, dismiss]);

  return (
    <ToastsContext value={context}>
      <Provider { ...rest } />
    </ToastsContext>
  );
};

ToastsControl.displayName = 'ToastsControl';

export {
  type ToastObject,
  type ToastObjectAction,
  type ToastsContextType,
  ToastsContext,
  useToasts,
} from './context';

export default ToastsControl;
