import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { classNames } from '@junipero/core';
import { Slot, Slottable } from '@radix-ui/react-slot';

import Spinner from '../Spinner';

export declare type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'link';

export declare type ControlSize = '1' | '2' | '3' | '4';

export declare interface ButtonProps extends ComponentPropsWithRef<'button'> {
  asChild?: boolean;
  loading?: boolean;
  size?: ControlSize;
  variant?: ButtonVariant;
}

export const getControlSizeClassName = (size?: ControlSize) => size && {
  1: 'control-1',
  2: 'control-2',
  3: 'control-3',
  4: 'control-4',
}[size];

export const controlTextClassName =
  'text-(length:--control-font-size) leading-(--control-line-height)';

export const getButtonClassName = ({
  variant = 'primary',
  size,
  icon,
  className,
}: Pick<ButtonProps, 'variant' | 'size' | 'className'> & {
  icon?: boolean;
} = {}) => classNames(
  'relative inline-flex shrink-0 items-center justify-center',
  'gap-(--control-gap) h-(--control-height)',
  icon ? 'w-(--control-height)' : 'px-(--control-padding-x)',
  'rounded-md font-medium whitespace-nowrap select-none',
  controlTextClassName,
  'cursor-pointer outline-none transition-colors',
  'focus-visible:ring-2 focus-visible:ring-ring',
  'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  'disabled:pointer-events-none disabled:opacity-50',
  'aria-disabled:pointer-events-none aria-disabled:opacity-50',
  '[&_svg]:size-4',
  getControlSizeClassName(size),
  {
    primary: 'bg-primary text-primary-foreground hover:bg-primary-hover ' +
      'active:bg-primary',
    secondary: 'bg-secondary text-secondary-foreground ' +
      'hover:bg-secondary-hover active:bg-secondary',
    outline: 'border border-border text-foreground hover:bg-accent',
    ghost: 'text-foreground hover:bg-accent',
    destructive: 'bg-destructive text-destructive-foreground ' +
      'hover:bg-destructive-hover active:bg-destructive',
    link: 'text-foreground underline-offset-4 hover:underline',
  }[variant],
  className,
);

const Button = ({
  asChild,
  children,
  className,
  disabled,
  icon,
  loading,
  size,
  variant = 'primary',
  onClick,
  ...rest
}: ButtonProps & { icon?: boolean }) => {
  const Comp = asChild ? Slot : 'button';

  const onClick_ = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) {
      e.preventDefault();

      return;
    }

    onClick?.(e);
  };

  return (
    <Comp
      type={asChild ? undefined : 'button'}
      data-slot="button"
      data-variant={variant}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      { ...rest }
      disabled={asChild ? undefined : disabled}
      className={classNames('j-button', getButtonClassName({ variant, size, icon, className }))}
      onClick={onClick_}
    >
      { loading && <Spinner /> }
      <Slottable>{ children }</Slottable>
    </Comp>
  );
};

Button.displayName = 'Button';

export default Button;
