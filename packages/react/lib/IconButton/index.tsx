import { classNames } from '@junipero/core';

import Button, { type ButtonProps } from '../Button';

export declare interface IconButtonProps extends ButtonProps {}

const IconButton = ({
  className,
  ...rest
}: IconButtonProps) => (
  <Button
    data-slot="icon-button"
    { ...rest }
    className={classNames('j-icon-button', className)}
    icon
  />
);

IconButton.displayName = 'IconButton';

export default IconButton;
