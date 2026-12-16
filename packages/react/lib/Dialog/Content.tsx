import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Close, Content } from '@radix-ui/react-dialog';
import { type PortalContainer } from '@junipero/hooks';

import { X } from '../icons';
import IconButton from '../IconButton';
import Overlay from './Overlay';
import Portal from './Portal';

export declare type DialogContentVariant =
  | 'default'
  | 'panel'
  | 'fullscreen';

export declare interface DialogContentProps
  extends ComponentPropsWithRef<typeof Content> {
  closable?: boolean;
  container?: PortalContainer | null;
  variant?: DialogContentVariant;
}

export const getDialogContentClassName = ({
  variant = 'default',
  className,
}: Pick<DialogContentProps, 'variant' | 'className'> = {}) => classNames(
  'group/dialog fixed z-50 flex flex-col overflow-hidden bg-popover',
  'text-popover-foreground border-border shadow-dialog outline-none',
  {
    default: 'top-1/2 left-1/2 w-[440px] max-w-[calc(100%-2rem)] ' +
      'max-h-[calc(100%-2rem)] rounded-xl border ' +
      '[transform:translate(-50%,-50%)] ' +
      'data-[state=open]:animate-dialog-in ' +
      'data-[state=closed]:animate-dialog-out',
    panel: 'inset-y-0 right-0 h-full w-[440px] max-w-full border-l ' +
      'data-[state=open]:animate-panel-in ' +
      'data-[state=closed]:animate-panel-out',
    fullscreen: 'inset-0 h-dvh w-dvw ' +
      'data-[state=open]:animate-fullscreen-in ' +
      'data-[state=closed]:animate-fullscreen-out',
  }[variant],
  className,
);

const DialogContent = ({
  children,
  className,
  closable = true,
  container,
  forceMount,
  variant = 'default',
  onEscapeKeyDown,
  onInteractOutside,
  ...rest
}: DialogContentProps) => (
  <Portal container={container} forceMount={forceMount}>
    <Overlay forceMount={forceMount} />
    <Content
      data-slot="dialog-content"
      data-variant={variant}
      data-closable={closable}
      forceMount={forceMount}
      { ...rest }
      className={classNames('j-dialog-content', getDialogContentClassName({ variant, className }))}
      onEscapeKeyDown={e => {
        onEscapeKeyDown?.(e);

        if (!closable) {
          e.preventDefault();
        }
      }}
      onInteractOutside={e => {
        onInteractOutside?.(e);

        if (!closable) {
          e.preventDefault();
        }
      }}
    >
      { children }
      { closable && (
        <div className="absolute top-4.5 right-4.5 flex">
          <Close asChild>
            <IconButton
              data-slot="dialog-close"
              className="j-dialog-close"
              variant="ghost"
              size="1"
              aria-label="Close"
            >
              <X className="text-muted-foreground" />
            </IconButton>
          </Close>
        </div>
      ) }
    </Content>
  </Portal>
);

DialogContent.displayName = 'Dialog.Content';

export default DialogContent;
