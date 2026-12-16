import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Root } from '@radix-ui/react-avatar';

import {
  type ControlSize,
  controlTextClassName,
  getControlSizeClassName,
} from '../Button';

export declare interface AvatarRootProps
  extends ComponentPropsWithRef<typeof Root> {
  size?: ControlSize;
}

const AvatarRoot = ({ className, size, ...rest }: AvatarRootProps) => (
  <Root
    data-slot="avatar"
    { ...rest }
    className={classNames(
      'j-avatar',
      'relative inline-flex size-(--control-height) shrink-0 items-center',
      'justify-center overflow-hidden rounded-full bg-muted align-middle',
      'select-none',
      controlTextClassName,
      getControlSizeClassName(size),
      className,
    )}
  />
);

AvatarRoot.displayName = 'Avatar.Root';

export default AvatarRoot;
