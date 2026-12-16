import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

import { X } from '../icons';

export declare interface TagProps extends ComponentPropsWithRef<'span'> {
  asChild?: boolean;
  removeLabel?: string;
  onRemove?(e: MouseEvent<HTMLButtonElement>): void;
}

const Tag = ({
  asChild,
  children,
  className,
  removeLabel,
  onRemove,
  ...rest
}: TagProps) => {
  const Comp = asChild ? Slot : 'span';

  const onRemove_ = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onRemove?.(e);
  };

  return (
    <Comp
      data-slot="tag"
      data-removable={onRemove ? '' : undefined}
      { ...rest }
      className={classNames(
        'j-tag',
        'inline-flex h-6 shrink-0 items-center gap-1 rounded-md border',
        'border-border bg-secondary text-small text-secondary-foreground',
        'whitespace-nowrap',
        onRemove ? 'pr-1.5 pl-2.5' : 'px-2.5',
        className,
      )}
    >
      { onRemove ? <span>{ children }</span> : children }
      { onRemove && (
        <button
          type="button"
          data-slot="tag-remove"
          aria-label={removeLabel ??
            (typeof children === 'string' ? `Remove ${children}` : 'Remove')}
          className={classNames(
            'j-tag-remove',
            'inline-flex size-4 cursor-pointer items-center justify-center',
            'rounded-sm text-muted-foreground outline-none',
            'hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
          )}
          onClick={onRemove_}
        >
          <X size={12} />
        </button>
      ) }
    </Comp>
  );
};

Tag.displayName = 'Tag';

export default Tag;
