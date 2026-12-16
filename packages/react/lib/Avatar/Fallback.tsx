import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Fallback } from '@radix-ui/react-avatar';

export declare interface AvatarFallbackProps
  extends ComponentPropsWithRef<typeof Fallback> {}

const AvatarFallback = ({ className, ...rest }: AvatarFallbackProps) => (
  <Fallback
    data-slot="avatar-fallback"
    { ...rest }
    className={classNames(
      'j-avatar-fallback',
      'flex size-full items-center justify-center font-medium',
      'text-muted-foreground uppercase',
      className,
    )}
  />
);

AvatarFallback.displayName = 'Avatar.Fallback';

export default AvatarFallback;
