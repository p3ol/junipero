import Button, { type ButtonProps } from '../Button';

export declare interface IconButtonProps extends ButtonProps {}

const IconButton = (props: IconButtonProps) => (
  <Button data-slot="icon-button" { ...props } icon />
);

IconButton.displayName = 'IconButton';

export default IconButton;
