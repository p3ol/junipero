import { type ReactNode, isValidElement } from 'react';

import Content, { type TooltipContentProps } from './Content';
import Root, { type TooltipRootProps } from './Root';
import Trigger from './Trigger';

export declare interface TooltipSimpleProps extends Omit<
  TooltipContentProps,
  'children' | 'content'
>, Pick<
  TooltipRootProps,
  | 'defaultOpen'
  | 'delayDuration'
  | 'disabled'
  | 'disableHoverableContent'
  | 'open'
  | 'trigger'
  | 'onOpenChange'
> {
  children?: ReactNode;
  text?: ReactNode;
}

const TooltipSimple = ({
  children,
  defaultOpen,
  delayDuration,
  disabled,
  disableHoverableContent,
  open,
  text,
  trigger,
  onOpenChange,
  ...rest
}: TooltipSimpleProps) => (
  <Root
    defaultOpen={defaultOpen}
    delayDuration={delayDuration}
    disabled={disabled}
    disableHoverableContent={disableHoverableContent}
    open={open}
    trigger={trigger}
    onOpenChange={onOpenChange}
  >
    <Trigger asChild>
      { isValidElement(children) ? children : <span>{ children }</span> }
    </Trigger>
    <Content { ...rest }>{ text }</Content>
  </Root>
);

TooltipSimple.displayName = 'Tooltip.Simple';

export default TooltipSimple;
