import { type ReactNode, useCallback, useEffect, useRef } from 'react';
import { classNames } from '@junipero/core';

import type { ToastVariant } from '../Toast/context';
import { type ToastObject, useToasts } from '../ToastsControl/context';
import * as Toast from '../Toast';

export declare interface ToastsProps extends Toast.ToastViewportProps {
  icons?: Partial<Record<ToastVariant, ReactNode>>;
}

const ToastExit = ({ onExit }: { onExit: () => void }): null => {
  useEffect(() => () => onExit(), [onExit]);

  return null;
};

const ToastsItem = ({
  icons,
  index,
  toast,
}: {
  icons?: ToastsProps['icons'];
  index: string | number;
  toast: ToastObject;
}) => {
  const { dismiss } = useToasts();
  const closedRef = useRef(false);
  const {
    index: _index,
    action,
    content,
    dismissible = true,
    duration,
    icon,
    lifespan,
    title,
    variant = 'default',
    onDismiss,
    onOpenChange,
    ...rest
  } = toast;
  const lifetime = duration ?? lifespan;

  const onOpenChange_ = (open: boolean) => {
    closedRef.current = !open;
    onOpenChange?.(open);
  };

  const onExit = useCallback(() => {
    if (!closedRef.current) {
      return;
    }

    dismiss(toast);
    onDismiss?.(index);
  }, [dismiss, toast, onDismiss, index]);

  return (
    <Toast.Root
      { ...rest }
      variant={variant}
      duration={lifetime === 0 ? Infinity : lifetime}
      onOpenChange={onOpenChange_}
    >
      { icon !== false && (
        <Toast.Icon>{ icon ?? icons?.[variant] ?? icons?.default }</Toast.Icon>
      ) }
      { title && <Toast.Title>{ title }</Toast.Title> }
      { content && <Toast.Description>{ content }</Toast.Description> }
      { action && (
        <Toast.Action altText={action.altText} onClick={action.onClick}>
          { action.label }
        </Toast.Action>
      ) }
      { dismissible && <Toast.Close /> }
      <ToastExit onExit={onExit} />
    </Toast.Root>
  );
};

const Toasts = ({ className, icons, ...rest }: ToastsProps) => {
  const { toasts } = useToasts();

  return (
    <>
      { toasts.map((toast, i) => (
        <ToastsItem
          key={toast.index ?? i}
          index={toast.index ?? i}
          toast={toast}
          icons={icons}
        />
      )) }
      <Toast.Viewport
        data-slot="toasts"
        { ...rest }
        className={classNames('j-toasts', className)}
      />
    </>
  );
};

Toasts.displayName = 'Toasts';

export default Toasts;
