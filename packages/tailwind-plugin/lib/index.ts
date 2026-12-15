import plugin from 'tailwindcss/plugin';
import { COLORS, THEME_COLORS } from '@junipero/core';

const toVariables = (colors: Record<string, string>) => Object.fromEntries(
  Object.entries(colors).map(([name, value]) => [`--color-${name}`, value])
);

const targetSlots = (slots: string[]) => {
  const selector = `:is(${slots.map(slot => `[data-slot=${slot}]`).join(', ')})`;

  return [`&${selector}`, `& ${selector}`];
};

export const FLOATING_SLOTS = [
  'popover-content',
  'dropdown-menu-content',
  'dropdown-menu-sub-content',
  'select-content',
  'combobox-content',
  'date-picker-content',
  'color-field-content',
  'tooltip-content',
  'dialog-content',
];

export const PARTS: Record<string, string[]> = {
  floating: FLOATING_SLOTS,
  popover: ['popover-content'],
  'dropdown-menu': ['dropdown-menu-content', 'dropdown-menu-sub-content'],
  'dropdown-menu-item': [
    'dropdown-menu-item',
    'dropdown-menu-checkbox-item',
    'dropdown-menu-radio-item',
    'dropdown-menu-sub-trigger',
  ],
  'dropdown-menu-label': ['dropdown-menu-label'],
  'dropdown-menu-separator': ['dropdown-menu-separator'],
  tooltip: ['tooltip-content'],
  'tooltip-arrow': ['tooltip-arrow'],
  dialog: ['dialog-content'],
  'dialog-overlay': ['dialog-overlay'],
  'dialog-header': ['dialog-header'],
  'dialog-body': ['dialog-body'],
  'dialog-footer': ['dialog-footer'],
  'dialog-title': ['dialog-title'],
  'dialog-description': ['dialog-description'],
  'dialog-close': ['dialog-close'],
  select: ['select-content'],
  'select-item': ['select-item'],
  combobox: ['combobox-content'],
  'combobox-item': ['combobox-item'],
  'date-picker': ['date-picker-content'],
  'color-field': ['color-field-content'],
};

export const OPEN_TRIGGERS: Record<string, string> = {
  popover: '[data-slot=popover-trigger][data-state=open]',
  'dropdown-menu': '[data-slot=dropdown-menu-trigger][data-state=open]',
  tooltip: '[data-slot=tooltip-trigger]:not([data-state=closed])',
  dialog: '[data-slot=dialog-trigger][data-state=open]',
  select: '[data-slot=select-trigger][data-state=open]',
  combobox: '[data-slot=combobox][data-state=open]',
  'date-picker': '[data-slot=date-picker][data-state=open]',
  'color-field': '[data-slot=color-field][data-state=open]',
};

const junipero: ReturnType<typeof plugin> = plugin(({
  addBase,
  addVariant,
  matchVariant,
}) => {
  addBase({
    ':root, .dark, [data-theme=dark]': toVariables(THEME_COLORS.dark),
    '.light, [data-theme=light]': toVariables(THEME_COLORS.light),
  });

  Object.entries(PARTS).forEach(([name, slots]) => {
    addVariant(name, targetSlots(slots));
  });

  Object.entries(OPEN_TRIGGERS).forEach(([name, trigger]) => {
    addVariant(`${name}-open`, [`&:is(${trigger})`, `:is(${trigger}) &`]);
  });

  const anyOpenTrigger = Object.values(OPEN_TRIGGERS).join(', ');

  addVariant('floating-open', [
    `&:is(${anyOpenTrigger})`,
    `:is(${anyOpenTrigger}) &`,
  ]);

  matchVariant('slot', slot => targetSlots([slot]));
}, {
  theme: {
    extend: {
      colors: {
        ...COLORS,
        ...Object.fromEntries(Object.keys(THEME_COLORS.dark).map(name => [
          name,
          `var(--color-${name})`,
        ])),
      },
    },
  },
});

export default junipero;
