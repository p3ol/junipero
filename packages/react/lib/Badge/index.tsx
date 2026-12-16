import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

export declare type BadgeVariant =
  | 'default'
  | 'outline'
  | 'solid'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export declare interface BadgeProps extends ComponentPropsWithRef<'span'> {
  asChild?: boolean;
  variant?: BadgeVariant;
}

const Badge = ({
  asChild,
  className,
  variant = 'default',
  ...rest
}: BadgeProps) => {
  const Comp = asChild ? Slot : 'span';

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      { ...rest }
      className={classNames(
        'j-badge',
        'inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2',
        'text-xs font-medium whitespace-nowrap [&_svg]:size-3',
        {
          default: 'bg-secondary text-secondary-foreground',
          outline: 'border border-border text-foreground',
          solid: 'bg-primary text-primary-foreground',
          success: 'border border-success-border bg-success-subtle ' +
            'text-success',
          warning: 'border border-warning-border bg-warning-subtle ' +
            'text-warning',
          danger: 'border border-danger-border bg-danger-subtle text-danger',
          info: 'border border-info-border bg-info-subtle text-info',
        }[variant],
        className,
      )}
    />
  );
};

Badge.displayName = 'Badge';

export default Badge;
