import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { classNames } from '@junipero/core';

export declare interface IconProps extends ComponentPropsWithoutRef<'svg'> {
  size?: number | string;
}

const createIcon = (name: string, children: ReactNode) => {
  const Icon = ({
    className,
    size = 16,
    strokeWidth = 1.5,
    ...rest
  }: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-slot="icon"
      { ...rest }
      className={classNames('j-icon', 'shrink-0', className)}
    >
      { children }
    </svg>
  );

  Icon.displayName = name;

  return Icon;
};

export const Check = createIcon('Check', <path d="M20 6 9 17l-5-5" />);

export const ChevronDown = createIcon('ChevronDown', (
  <path d="m6 9 6 6 6-6" />
));

export const ChevronUp = createIcon('ChevronUp', <path d="m18 15-6-6-6 6" />);

export const ChevronLeft = createIcon('ChevronLeft', (
  <path d="m15 18-6-6 6-6" />
));

export const ChevronRight = createIcon('ChevronRight', (
  <path d="m9 18 6-6-6-6" />
));

export const ChevronsUpDown = createIcon('ChevronsUpDown', (
  <>
    <path d="m7 15 5 5 5-5" />
    <path d="m7 9 5-5 5 5" />
  </>
));

export const X = createIcon('X', (
  <>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </>
));

export const Minus = createIcon('Minus', <path d="M5 12h14" />);

export const Plus = createIcon('Plus', (
  <>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </>
));

export const Info = createIcon('Info', (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </>
));

export const CircleCheck = createIcon('CircleCheck', (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </>
));

export const CircleX = createIcon('CircleX', (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="m15 9-6 6" />
    <path d="m9 9 6 6" />
  </>
));

export const TriangleAlert = createIcon('TriangleAlert', (
  <>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </>
));

export const LoaderCircle = createIcon('LoaderCircle', (
  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
));

export const Ellipsis = createIcon('Ellipsis', (
  <>
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </>
));

export const Calendar = createIcon('Calendar', (
  <>
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M3 10h18" />
  </>
));

export const Clock = createIcon('Clock', (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </>
));

export const Search = createIcon('Search', (
  <>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </>
));

export const ArrowDown = createIcon('ArrowDown', (
  <>
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </>
));

export const ArrowUp = createIcon('ArrowUp', (
  <>
    <path d="m5 12 7-7 7 7" />
    <path d="M12 19V5" />
  </>
));

export const ArrowUpDown = createIcon('ArrowUpDown', (
  <>
    <path d="m21 16-4 4-4-4" />
    <path d="M17 20V4" />
    <path d="m3 8 4-4 4 4" />
    <path d="M7 4v16" />
  </>
));

export const GripVertical = createIcon('GripVertical', (
  <>
    <circle cx="9" cy="12" r="1" />
    <circle cx="9" cy="5" r="1" />
    <circle cx="9" cy="19" r="1" />
    <circle cx="15" cy="12" r="1" />
    <circle cx="15" cy="5" r="1" />
    <circle cx="15" cy="19" r="1" />
  </>
));

export const Maximize = createIcon('Maximize', (
  <>
    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
    <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
    <path d="M3 16v3a2 2 0 0 0 2 2h3" />
    <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
  </>
));

export const ZoomIn = createIcon('ZoomIn', (
  <>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
    <path d="M11 8v6" />
    <path d="M8 11h6" />
  </>
));

export const ZoomOut = createIcon('ZoomOut', (
  <>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
    <path d="M8 11h6" />
  </>
));
