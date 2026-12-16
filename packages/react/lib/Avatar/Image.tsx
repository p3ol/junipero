import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Image } from '@radix-ui/react-avatar';

export declare interface AvatarImageProps
  extends ComponentPropsWithRef<typeof Image> {}

const AvatarImage = ({ className, ...rest }: AvatarImageProps) => (
  <Image
    data-slot="avatar-image"
    { ...rest }
    className={classNames('j-avatar-image', 'size-full object-cover', className)}
  />
);

AvatarImage.displayName = 'Avatar.Image';

export default AvatarImage;
