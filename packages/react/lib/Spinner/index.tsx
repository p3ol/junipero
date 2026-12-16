import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface SpinnerProps extends ComponentPropsWithRef<'svg'> {
  size?: 16 | 20 | 24 | 32 | number;
}

const Spinner = ({
  className,
  size = 16,
  ...rest
}: SpinnerProps) => (
  <svg
    role="status"
    aria-label="Loading"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    strokeWidth={2}
    data-slot="spinner"
    { ...rest }
    className={classNames('j-spinner', 'shrink-0 animate-spin', className)}
  >
    <circle cx="12" cy="12" r="10" stroke="var(--color-border)" />
    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeLinecap="round" />
  </svg>
);

Spinner.displayName = 'Spinner';

export default Spinner;
