import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

export declare interface TouchableZoneProps
  extends ComponentPropsWithRef<'button'> {
  asChild?: boolean;
}

const TouchableZone = ({
  asChild,
  className,
  ...rest
}: TouchableZoneProps) => {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      type={asChild ? undefined : 'button'}
      data-slot="touchable-zone"
      { ...rest }
      className={classNames(
        'j-touchable-zone',
        'inline-flex items-center justify-center gap-2 p-6',
        'rounded-lg border border-dashed border-border bg-muted',
        'text-sm text-muted-foreground cursor-pointer select-none',
        'outline-none transition-colors',
        'hover:bg-accent hover:text-accent-foreground active:bg-muted',
        'focus-visible:ring-2 focus-visible:ring-ring',
        'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:pointer-events-none disabled:opacity-50',
        'aria-disabled:pointer-events-none aria-disabled:opacity-50',
        className,
      )}
    />
  );
};

TouchableZone.displayName = 'TouchableZone';

export default TouchableZone;
