import { type ComponentPropsWithRef, useMemo } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';
import {
  useControllableState,
  useEffectAfterMount,
  useMergedRefs,
  usePresence,
  useTimeout,
} from '@junipero/hooks';

import {
  type AlertContextType,
  type AlertVariant,
  AlertContext,
} from './context';

export declare interface AlertRootProps extends ComponentPropsWithRef<'div'> {
  asChild?: boolean;
  defaultOpen?: boolean;
  index?: string | number;
  lifespan?: number;
  open?: boolean;
  variant?: AlertVariant;
  onDismiss?(index?: string | number): void;
  onOpenChange?(open: boolean): void;
}

const AlertRoot = ({
  ref,
  asChild,
  className,
  defaultOpen = true,
  index,
  lifespan = 0,
  open: openProp,
  variant = 'default',
  onDismiss,
  onOpenChange,
  ...rest
}: AlertRootProps) => {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [present, presenceRef] = usePresence<HTMLDivElement>(open);
  const mergedRef = useMergedRefs(ref, presenceRef);
  const Comp = asChild ? Slot : 'div';

  useTimeout(() => {
    setOpen(false);
  }, lifespan, [lifespan, open], { enabled: lifespan > 0 && open });

  useEffectAfterMount(() => {
    if (!present) {
      onDismiss?.(index);
    }
  }, [present]);

  const context = useMemo<AlertContextType>(() => ({
    variant,
    close: () => setOpen(false),
  }), [variant, setOpen]);

  if (!present) {
    return null;
  }

  return (
    <AlertContext value={context}>
      <Comp
        role={variant === 'warning' || variant === 'danger'
          ? 'alert' : 'status'}
        data-slot="alert"
        data-variant={variant}
        data-state={open ? 'open' : 'closed'}
        { ...rest }
        ref={mergedRef}
        className={classNames(
          'j-alert',
          'grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start',
          'rounded-xl border p-4 text-foreground',
          'data-[state=open]:animate-fade-in',
          'data-[state=closed]:animate-fade-out',
          {
            default: 'bg-card border-border',
            info: 'bg-info-subtle border-info-border',
            success: 'bg-success-subtle border-success-border',
            warning: 'bg-warning-subtle border-warning-border',
            danger: 'bg-danger-subtle border-danger-border',
          }[variant],
          className,
        )}
      />
    </AlertContext>
  );
};

AlertRoot.displayName = 'Alert.Root';

export default AlertRoot;
