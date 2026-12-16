import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Content } from '@radix-ui/react-tooltip';
import { type PortalContainer } from '@junipero/hooks';

import { useTooltip } from './context';
import Arrow from './Arrow';
import Portal from './Portal';

export declare interface TooltipContentProps
  extends ComponentPropsWithRef<typeof Content> {
  arrow?: boolean;
  container?: PortalContainer | null;
}

const TooltipContent = ({
  arrow = true,
  children,
  className,
  container,
  forceMount,
  sideOffset = 4,
  onPointerDownOutside,
  ...rest
}: TooltipContentProps) => {
  const tooltip = useTooltip();

  return (
    <Portal container={container} forceMount={forceMount}>
      <Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        forceMount={forceMount}
        { ...rest }
        className={classNames(
          'j-tooltip-content',
          'z-50 max-w-64 rounded-md bg-primary px-2.5 py-1.25 text-xs',
          'text-primary-foreground',
          'origin-(--radix-tooltip-content-transform-origin)',
          'data-[state=delayed-open]:animate-fade-in',
          'data-[state=instant-open]:animate-fade-in',
          'data-[state=closed]:animate-fade-out',
          className,
        )}
        onPointerDownOutside={e => {
          onPointerDownOutside?.(e);

          if (tooltip?.triggerRef.current?.contains(e.target as Node)) {
            e.preventDefault();
          }
        }}
      >
        { children }
        { arrow && <Arrow /> }
      </Content>
    </Portal>
  );
};

TooltipContent.displayName = 'Tooltip.Content';

export default TooltipContent;
