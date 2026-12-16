import {
  type CSSProperties,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  Fragment,
  useMemo,
  useRef,
  useState,
} from 'react';
import { classNames, parseColor, stringifyColor } from '@junipero/core';
import { useControllableState, useMergedRefs } from '@junipero/hooks';
import * as Slider from '@radix-ui/react-slider';

import {
  type ControlSize,
  controlTextClassName,
  getControlSizeClassName,
} from '../Button';
import { type FieldStateProps, useFieldState } from '../Field/context';
import { ChevronDown, ChevronUp } from '../icons';
import * as Popover from '../Popover';
import * as Tooltip from '../Tooltip';

export declare type ColorFieldFormat =
  | 'auto'
  | 'hex'
  | 'rgb'
  | 'rgba'
  | 'hsl'
  | 'hsla';

export declare interface ColorFieldPreset {
  /** Value given to the field when picked (e.g. `#6C5CE7`, `var(--brand)`) */
  value: string;
  /**
   * Displayed in a tooltip, and in the field instead of the value when the
   * preset is selected (if it's a string)
   */
  title?: ReactNode;
  /** Displayed color, if `value` can't be displayed as is */
  color?: string;
}

export declare interface ColorFieldPresetGroup {
  /** Displayed above the presets of the group */
  label?: ReactNode;
  presets: ColorFieldPreset[];
}

export declare interface ColorFieldMenuContentHelpers {
  /** Current value of the field */
  value: string;
  /** Changes the value of the field (like typing it), e.g. to pick a preset */
  setValue(value: string): void;
  close(): void;
}

export declare interface ColorFieldProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'size' | 'children'
>, FieldStateProps<string> {
  alphaLabel?: string;
  container?: Popover.PopoverContentProps['container'];
  defaultOpen?: boolean;
  format?: ColorFieldFormat;
  hueLabel?: string;
  open?: boolean;
  openOnFocus?: boolean;
  /**
   * Colors that can be picked in one click, displayed in the color menu
   * below the color wheel. They can be split into groups, each with its own
   * label (e.g. `[{ label: 'Brand', presets: [...] }, ...]`)
   */
  presets?: (ColorFieldPreset | ColorFieldPresetGroup)[];
  /** Displayed above the presets that are not in a group */
  presetsLabel?: ReactNode;
  saturationLabel?: string;
  size?: ControlSize;
  toggleLabel?: string;
  onOpenChange?(open: boolean): void;
  /**
   * Extra content displayed inside the color menu, below the color wheel
   * & presets
   */
  renderMenuContent?(helpers: ColorFieldMenuContentHelpers): ReactNode;
}

interface Hsva {
  h: number;
  s: number;
  v: number;
  a: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value || 0));

const defaultHsva: Hsva = { h: 0, s: 0, v: 1, a: 1 };

const checkerboard = 'repeating-conic-gradient(var(--color-tile-light) ' +
  '0% 25%, var(--color-tile-dark) 0% 50%) 50% / 8px 8px';

const ColorField = ({
  alphaLabel = 'Alpha',
  className,
  container,
  defaultOpen = false,
  defaultValue = '',
  disabled,
  format = 'auto',
  hueLabel = 'Hue',
  id,
  invalid,
  name,
  open: openProp,
  openOnFocus = false,
  presets,
  presetsLabel = 'Presets',
  ref,
  required,
  saturationLabel = 'Saturation and brightness',
  size,
  style,
  toggleLabel = 'Toggle color picker',
  value: valueProp,
  onBlur,
  onChange,
  onFocus,
  onOpenChange,
  onValidate,
  onValueChange,
  renderMenuContent,
  ...rest
}: ColorFieldProps) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, inputRef);
  const field = useFieldState<string>({
    defaultValue,
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate,
    onValueChange,
  }, inputRef);
  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [editing, setEditing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [syncedValue, setSyncedValue] = useState(field.value);
  const [hsva, setHsva] = useState<Hsva>(() => ({
    ...defaultHsva,
    ...parseColor(field.value),
  }));

  if (field.value !== syncedValue) {
    const parsed = parseColor(field.value);

    setSyncedValue(field.value);

    if (parsed) {
      setHsva({ ...defaultHsva, ...parsed });
    }
  }

  const presetGroups = useMemo(() => {
    const groups: ColorFieldPresetGroup[] = [];
    let ungrouped: ColorFieldPresetGroup | undefined;

    for (const item of presets || []) {
      if ('presets' in item) {
        groups.push(item);
      } else {
        if (!ungrouped) {
          ungrouped = { label: presetsLabel, presets: [] };
          groups.push(ungrouped);
        }

        ungrouped.presets.push(item);
      }
    }

    return groups.filter(g => g.presets?.length > 0);
  }, [presets, presetsLabel]);

  const selectedPreset = useMemo(() => (
    presetGroups
      .flatMap(g => g.presets)
      .find(p => p.value === field.value)
  ), [presetGroups, field.value]);

  const onOpenChange_ = (next: boolean) => {
    if (field.disabled) {
      return;
    }

    setOpen(next);
    field.setFocused(next || document.activeElement === inputRef.current);
  };

  const pick = (next: Hsva) => {
    if (field.disabled) {
      return;
    }

    const value = stringifyColor(next, format);

    setHsva(next);
    setSyncedValue(value);
    field.setValue(value);
  };

  const pickFromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const rect = areaRef.current.getBoundingClientRect();

    pick({
      ...hsva,
      s: clamp((e.clientX - rect.left) / rect.width),
      v: 1 - clamp((e.clientY - rect.top) / rect.height),
    });
  };

  const onAreaPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || field.disabled) {
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    pickFromPointer(e);
  };

  const onAreaPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      pickFromPointer(e);
    }
  };

  const onAreaKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = (e.shiftKey ? 10 : 1) * (
      ['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 1
    );
    const key = ({
      ArrowLeft: 's',
      ArrowRight: 's',
      ArrowDown: 'v',
      ArrowUp: 'v',
    } as Record<string, 's' | 'v'>)[e.key];

    if (!key) {
      return;
    }

    e.preventDefault();
    pick({
      ...hsva,
      [key]: clamp((Math.round(hsva[key] * 100) + step) / 100),
    });
  };

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    field.setValue(e.target.value);
  };

  const onInputFocus = (e: FocusEvent<HTMLInputElement>) => {
    setEditing(true);
    field.setFocused(true);

    if (openOnFocus) {
      onOpenChange_(true);
    }

    onFocus?.(e);
  };

  const onInputBlur = (e: FocusEvent<HTMLInputElement>) => {
    setEditing(false);

    if (!open) {
      field.setFocused(false);
    }

    onBlur?.(e);
  };

  const onAnchorPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    if (target.closest('input, button')) {
      return;
    }

    e.preventDefault();

    if (target.closest('[data-slot=color-field-swatch]')) {
      onOpenChange_(!open);
    } else {
      inputRef.current?.focus();
    }
  };

  const onPresetClick = (preset: ColorFieldPreset) => {
    field.setValue(preset.value);
    setEditing(false);
    onOpenChange_(false);
  };

  const opaque = stringifyColor({ ...hsva, a: 1 }, 'rgb');
  const pureHue = stringifyColor({ h: hsva.h, s: 1, v: 1, a: 1 }, 'rgb');
  const Chevron = open ? ChevronUp : ChevronDown;

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange_}>
      <Popover.Anchor asChild>
        <div
          ref={anchorRef}
          data-slot="color-field"
          data-state={open ? 'open' : 'closed'}
          data-invalid={field.controlProps['data-invalid']}
          data-disabled={field.controlProps['data-disabled']}
          style={style}
          className={classNames(
            'j-color-field',
            'relative flex items-center gap-2 cursor-text pl-2',
            'pr-(--control-input-padding-x)',
            'h-(--control-height) rounded-md border border-input',
            'bg-background bg-clip-padding transition-colors',
            'focus-within:outline-2 focus-within:-outline-offset-1',
            'focus-within:outline-ring data-[invalid]:outline-danger',
            'data-[state=open]:outline-2 data-[state=open]:-outline-offset-1',
            'data-[state=open]:outline-ring',
            'data-[invalid]:border-danger',
            'data-[disabled]:cursor-not-allowed data-[disabled]:border-border',
            'data-[disabled]:bg-muted data-[disabled]:opacity-50',
            getControlSizeClassName(size),
            className,
          )}
          onPointerDown={onAnchorPointerDown}
        >
          <span
            data-slot="color-field-swatch"
            className={classNames(
              'j-color-field-swatch',
              'size-4 shrink-0 cursor-pointer rounded-sm',
              'inset-ring inset-ring-foreground/25',
            )}
            style={{
              '--swatch-color': selectedPreset?.color || field.value ||
                'transparent',
              background: 'linear-gradient(var(--swatch-color) 0 0), ' +
                checkerboard,
            } as CSSProperties}
          />
          <input
            { ...rest }
            { ...field.controlProps }
            ref={mergedRef}
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={selectedPreset && !editing &&
              typeof selectedPreset.title === 'string'
              ? selectedPreset.title
              : field.value ?? ''}
            className={classNames(
              'h-full min-w-0 flex-1 bg-transparent font-mono',
              controlTextClassName,
              'text-foreground outline-none placeholder:text-muted-foreground',
              'disabled:cursor-not-allowed',
            )}
            onChange={onInputChange}
            onFocus={onInputFocus}
            onBlur={onInputBlur}
          />
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label={toggleLabel}
              disabled={field.disabled}
              data-slot="color-field-trigger"
              className={classNames(
                'j-color-field-trigger',
                'flex shrink-0 cursor-pointer items-center justify-center',
                'rounded-sm text-muted-foreground outline-none',
                'disabled:cursor-not-allowed',
              )}
            >
              <Chevron />
            </button>
          </Popover.Trigger>
          <input type="hidden" name={name} value={field.value ?? ''} />
        </div>
      </Popover.Anchor>
      <Popover.Content
        sideOffset={8}
        container={container}
        data-slot="color-field-content"
        className="j-color-field-content flex w-64 flex-col gap-3"
        onOpenAutoFocus={e => {
          if (document.activeElement === inputRef.current) {
            e.preventDefault();
          }
        }}
        onInteractOutside={e => {
          if (anchorRef.current?.contains(e.target as Node)) {
            e.preventDefault();
          }
        }}
      >
        <div
          ref={areaRef}
          role="slider"
          tabIndex={field.disabled ? undefined : 0}
          aria-label={saturationLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsva.s * 100)}
          aria-valuetext={`${Math.round(hsva.s * 100)}%, ` +
            `${Math.round(hsva.v * 100)}%`}
          aria-disabled={field.disabled || undefined}
          data-slot="color-field-area"
          data-dragging={dragging || undefined}
          className={classNames(
            'j-color-field-area',
            'relative h-36 w-full cursor-crosshair touch-none rounded-md',
            'outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'focus-visible:ring-offset-2 focus-visible:ring-offset-popover',
          )}
          style={{
            backgroundColor: pureHue,
            backgroundImage: 'linear-gradient(to top, rgb(0 0 0), ' +
              'transparent), linear-gradient(to right, rgb(255 255 255), ' +
              'transparent)',
          }}
          onPointerDown={onAreaPointerDown}
          onPointerMove={onAreaPointerMove}
          onPointerUp={() => setDragging(false)}
          onLostPointerCapture={() => setDragging(false)}
          onKeyDown={onAreaKeyDown}
        >
          <span
            data-slot="color-field-area-thumb"
            className={classNames(
              'j-color-field-area-thumb',
              'pointer-events-none absolute size-3 -translate-x-1/2',
              '-translate-y-1/2 rounded-full border-2 border-ring shadow-sm',
            )}
            style={{
              left: `${hsva.s * 100}%`,
              top: `${(1 - hsva.v) * 100}%`,
              backgroundColor: opaque,
            }}
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-1 flex-col gap-2">
            <Slider.Root
              data-slot="color-field-hue"
              max={360}
              step={1}
              value={[Math.round(hsva.h * 360)]}
              disabled={field.disabled}
              className={classNames(
                'j-color-field-hue',
                'relative flex h-3 w-full touch-none select-none',
                'items-center',
              )}
              onValueChange={([h]) => pick({ ...hsva, h: h / 360 })}
            >
              <Slider.Track
                className="relative h-3 grow rounded-full"
                style={{
                  background: 'linear-gradient(to right, ' +
                    Array.from({ length: 7 }, (_, i) => (
                      `hsl(${i * 60} 100% 50%)`
                    )).join(', ') + ')',
                }}
              />
              <Slider.Thumb
                aria-label={hueLabel}
                className={classNames(
                  'block size-4 rounded-full border-2 border-ring shadow-sm',
                  'outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  'focus-visible:ring-offset-2',
                  'focus-visible:ring-offset-popover',
                )}
                style={{ backgroundColor: pureHue }}
              />
            </Slider.Root>
            <Slider.Root
              data-slot="color-field-alpha"
              max={100}
              step={1}
              value={[Math.round(hsva.a * 100)]}
              disabled={field.disabled}
              className={classNames(
                'j-color-field-alpha',
                'relative flex h-3 w-full touch-none select-none',
                'items-center',
              )}
              onValueChange={([a]) => pick({ ...hsva, a: a / 100 })}
            >
              <Slider.Track
                className="relative h-3 grow rounded-full"
                style={{
                  background: `linear-gradient(to right, transparent, ${
                    opaque}), ${checkerboard}`,
                }}
              />
              <Slider.Thumb
                aria-label={alphaLabel}
                className={classNames(
                  'block size-4 rounded-full border-2 border-ring shadow-sm',
                  'outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  'focus-visible:ring-offset-2',
                  'focus-visible:ring-offset-popover',
                )}
                style={{
                  background: `linear-gradient(${
                    stringifyColor(hsva, 'rgba')} 0 0), ${checkerboard}`,
                }}
              />
            </Slider.Root>
          </div>
          <div
            data-slot="color-field-preview"
            className={classNames(
              'j-color-field-preview',
              'size-8 shrink-0 rounded-md',
              'inset-ring inset-ring-foreground/25',
            )}
            style={{
              background: `linear-gradient(${
                stringifyColor(hsva, 'rgba')} 0 0), ${checkerboard}`,
            }}
          />
        </div>
        { presetGroups.length > 0 && (
          <Tooltip.Provider>
            { presetGroups.map((group, g) => (
              <div
                key={g}
                data-slot="color-field-presets"
                className="j-color-field-presets flex flex-col gap-1.5"
              >
                { group.label && (
                  <div
                    data-slot="color-field-presets-label"
                    className="j-color-field-presets-label text-xs text-muted-foreground"
                  >
                    { group.label }
                  </div>
                ) }
                <div className="flex flex-wrap gap-1.5">
                  { group.presets.map((preset, i) => {
                    const selected = field.value === preset.value;
                    const button = (
                      <button
                        type="button"
                        aria-label={typeof preset.title === 'string'
                          ? preset.title : preset.value}
                        aria-pressed={selected}
                        disabled={field.disabled}
                        data-slot="color-field-preset"
                        data-state={selected ? 'on' : 'off'}
                        className={classNames(
                          'j-color-field-preset',
                          'size-5 cursor-pointer rounded-sm outline-none',
                          'inset-ring inset-ring-foreground/25',
                          'disabled:pointer-events-none',
                          selected
                            ? 'ring-2 ring-ring ring-offset-2 ' +
                              'ring-offset-popover'
                            : 'focus-visible:ring-2 focus-visible:ring-ring ' +
                              'focus-visible:ring-offset-2 ' +
                              'focus-visible:ring-offset-popover',
                        )}
                        style={{
                          backgroundColor: preset.color ?? preset.value,
                        }}
                        onClick={() => onPresetClick(preset)}
                      />
                    );

                    return preset.title ? (
                      <Tooltip.Root key={i}>
                        <Tooltip.Trigger asChild>{ button }</Tooltip.Trigger>
                        <Tooltip.Content
                          side="top"
                          container={container}
                          data-slot="color-field-preset-tooltip"
                          className="j-color-field-preset-tooltip"
                        >
                          { preset.title }
                        </Tooltip.Content>
                      </Tooltip.Root>
                    ) : (
                      <Fragment key={i}>{ button }</Fragment>
                    );
                  }) }
                </div>
              </div>
            )) }
          </Tooltip.Provider>
        ) }
        { renderMenuContent && (
          <div data-slot="color-field-content-extra" className="j-color-field-content-extra">
            { renderMenuContent({
              value: field.value,
              setValue: field.setValue,
              close: () => onOpenChange_(false),
            }) }
          </div>
        ) }
      </Popover.Content>
    </Popover.Root>
  );
};

ColorField.displayName = 'ColorField';

export default ColorField;
