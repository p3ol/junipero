import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface TextFieldSlotProps
  extends ComponentPropsWithRef<'div'> {
  side?: 'left' | 'right';
}

const TextFieldSlot = ({
  className,
  side = 'left',
  ...rest
}: TextFieldSlotProps) => (
  <div
    data-slot="text-field-slot"
    data-side={side}
    { ...rest }
    className={classNames(
      'j-text-field-slot',
      'flex shrink-0 items-center gap-1 text-muted-foreground',
      '[&_svg]:size-4',
      side === 'left' ? '-order-1' : 'order-1',
      className,
    )}
  />
);

TextFieldSlot.displayName = 'TextField.Slot';

export default TextFieldSlot;
