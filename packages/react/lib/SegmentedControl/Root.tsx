import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Root } from '@radix-ui/react-radio-group';

import { type ControlSize, getControlSizeClassName } from '../Button';

export declare interface SegmentedControlRootProps
  extends ComponentPropsWithRef<typeof Root> {
  size?: ControlSize;
}

const SegmentedControlRoot = ({
  className,
  orientation = 'horizontal',
  size,
  ...rest
}: SegmentedControlRootProps) => (
  <Root
    data-slot="segmented-control"
    orientation={orientation}
    loop
    { ...rest }
    className={classNames(
      'j-segmented-control',
      'inline-flex w-fit items-center rounded-lg bg-muted p-1',
      'data-[disabled]:opacity-50',
      getControlSizeClassName(size),
      className,
    )}
  />
);

SegmentedControlRoot.displayName = 'SegmentedControl.Root';

export default SegmentedControlRoot;
