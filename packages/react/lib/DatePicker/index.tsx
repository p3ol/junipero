import {
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { type FixedArray, classNames } from '@junipero/core';
import { useControllableState } from '@junipero/hooks';

import {
  type ControlSize,
  controlTextClassName,
  getControlSizeClassName,
} from '../Button';
import { type FieldStateProps, useFieldState } from '../Field/context';
import { Calendar as CalendarIcon, Clock, X } from '../icons';
import * as Popover from '../Popover';
import Calendar, { type CalendarProps } from '../Calendar';

export declare interface DatePickerProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'value' | 'defaultValue' | 'onChange' | 'children'
>, FieldStateProps<Date | null>, Pick<
  CalendarProps,
  | 'fixedWeeks'
  | 'locale'
  | 'max'
  | 'min'
  | 'monthNames'
  | 'nextMonthLabel'
  | 'previousMonthLabel'
  | 'weekDaysNames'
  | 'weekStartsOn'
> {
  children?: ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  container?: Popover.PopoverContentProps['container'];
  defaultOpen?: boolean;
  name?: string;
  open?: boolean;
  placeholder?: string;
  size?: ControlSize;
  time?: boolean;
  timeLabel?: string;
  timePlaceholder?: string;
  formatValue?(
    value: Date,
    options: { time: boolean; locale?: string }
  ): string;
  onOpenChange?(open: boolean): void;
  parseTime?(time: string): FixedArray<number, 3>;
}

const pad = (n: number) => String(n).padStart(2, '0');

const formatTime = (date?: Date | null) => date
  ? `${pad(date.getHours())}:${pad(date.getMinutes())}:` +
    pad(date.getSeconds())
  : '';

const defaultFormatValue: DatePickerProps['formatValue'] = (
  value,
  { time, locale },
) => new Intl.DateTimeFormat(locale, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  ...time && { hour: '2-digit', minute: '2-digit', second: '2-digit' },
}).format(value);

const DatePicker = ({
  children,
  className,
  clearable = true,
  clearLabel = 'Clear',
  container,
  defaultOpen = false,
  defaultValue = null,
  disabled,
  fixedWeeks,
  id,
  invalid,
  locale,
  max,
  min,
  monthNames,
  name,
  nextMonthLabel,
  open: openProp,
  placeholder,
  previousMonthLabel,
  required,
  size,
  style,
  time = false,
  timeLabel = 'Time',
  timePlaceholder = '00:00:00',
  value: valueProp,
  weekDaysNames,
  weekStartsOn,
  formatValue = defaultFormatValue,
  onBlur,
  onFocus,
  onOpenChange,
  onValidate,
  onValueChange,
  parseTime,
  ...rest
}: DatePickerProps) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const field = useFieldState<Date | null>({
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
  const [timeValue, setTimeValue] = useState(() => formatTime(field.value));
  const [syncedValue, setSyncedValue] = useState(field.value);

  if (field.value?.getTime() !== syncedValue?.getTime()) {
    setSyncedValue(field.value);
    setTimeValue(formatTime(field.value));
  }

  const applyTime = (date: Date) => {
    const result = new Date(date);
    const [hours = 0, minutes = 0, seconds = 0] = parseTime
      ? parseTime(timeValue) ?? []
      : timeValue.split(':').slice(0, 3).map(v => parseInt(v, 10) || 0);
    const pm = /pm/i.test(timeValue) && hours < 12;

    result.setHours(
      Math.min(23, hours + (pm ? 12 : 0)),
      Math.min(59, minutes),
      Math.min(59, seconds),
    );

    return result;
  };

  const onOpenChange_ = (next: boolean) => {
    if (field.disabled) {
      return;
    }

    setOpen(next);
    field.setFocused(next);
  };

  const onSelect = (date: Date) => {
    field.setValue(time ? applyTime(date) : date);

    if (!time) {
      onOpenChange_(false);
    }
  };

  const onTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;

    setTimeValue(
      val.length % 3 === 0 &&
      val.length > timeValue.length &&
      !val.endsWith(':') &&
      (val.match(/:/g) || []).length < 2
        ? val.slice(0, -1) + ':' + val.slice(-1)
        : val
    );
  };

  const commitTime = () => {
    if (!time || !field.value) {
      return;
    }

    const next = applyTime(field.value);

    if (next.getTime() !== field.value.getTime()) {
      field.setValue(next);
    }
  };

  const onTimeKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitTime();
    }
  };

  const onFocus_ = (e: FocusEvent<HTMLButtonElement>) => {
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLButtonElement>) => {
    if (!open) {
      field.setFocused(false);
    }

    onBlur?.(e);
  };

  const {
    required: controlRequired,
    ...controlProps
  } = field.controlProps;
  const formatted = field.value
    ? formatValue(field.value, { time, locale })
    : '';

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange_}>
      <Popover.Anchor asChild>
        <div
          ref={anchorRef}
          data-slot="date-picker"
          data-state={open ? 'open' : 'closed'}
          data-invalid={controlProps['data-invalid']}
          data-disabled={controlProps['data-disabled']}
          style={style}
          className={classNames(
            'j-date-picker',
            'relative flex items-center gap-2 pr-(--control-input-padding-x)',
            'h-(--control-height) rounded-md border border-input',
            'bg-background bg-clip-padding transition-colors',
            controlTextClassName,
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
        >
          <Popover.Trigger asChild>
            <button
              type="button"
              title={formatted || undefined}
              aria-required={controlRequired || undefined}
              { ...rest }
              { ...controlProps }
              data-slot="date-picker-trigger"
              className={classNames(
                'j-date-picker-trigger',
                'flex h-full min-w-0 flex-1 items-center gap-2',
                'cursor-pointer bg-transparent pl-(--control-input-padding-x)',
                'text-left outline-none disabled:cursor-not-allowed',
              )}
              onFocus={onFocus_}
              onBlur={onBlur_}
            >
              <CalendarIcon className="text-muted-foreground" />
              <span
                data-slot="date-picker-value"
                data-placeholder={!formatted || undefined}
                className={classNames(
                  'j-date-picker-value',
                  'min-w-0 flex-1 truncate',
                  formatted ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                { formatted || placeholder }
              </span>
            </button>
          </Popover.Trigger>
          { clearable && !!field.value && !field.disabled && (
            <button
              type="button"
              aria-label={clearLabel}
              data-slot="date-picker-clear"
              className={classNames(
                'j-date-picker-clear',
                'flex shrink-0 cursor-pointer items-center justify-center',
                'rounded-sm text-muted-foreground outline-none',
                'transition-colors hover:text-foreground',
                'focus-visible:text-foreground',
              )}
              onClick={() => field.setValue(null)}
            >
              <X />
            </button>
          ) }
          <input
            ref={inputRef}
            type="hidden"
            name={name}
            value={field.value?.toISOString() ?? ''}
          />
        </div>
      </Popover.Anchor>
      <Popover.Content
        sideOffset={8}
        container={container}
        data-slot="date-picker-content"
        className="j-date-picker-content flex flex-col gap-3"
        onOpenAutoFocus={e => e.preventDefault()}
        onInteractOutside={e => {
          if (anchorRef.current?.contains(e.target as Node)) {
            e.preventDefault();
          }
        }}
      >
        <Calendar
          autoFocus
          value={field.value}
          disabled={field.disabled}
          fixedWeeks={fixedWeeks}
          locale={locale}
          max={max}
          min={min}
          monthNames={monthNames}
          nextMonthLabel={nextMonthLabel}
          previousMonthLabel={previousMonthLabel}
          weekDaysNames={weekDaysNames}
          weekStartsOn={weekStartsOn}
          onValueChange={onSelect}
        />
        { time && (
          <div
            data-slot="date-picker-time"
            className={classNames(
              'j-date-picker-time',
              'flex h-8 items-center gap-2 rounded-md border border-input',
              'bg-background bg-clip-padding px-3 text-sm',
              'transition-colors focus-within:outline-2',
              'focus-within:-outline-offset-1 focus-within:outline-ring',
            )}
          >
            <Clock className="text-muted-foreground" />
            <input
              type="text"
              inputMode="numeric"
              aria-label={timeLabel}
              placeholder={timePlaceholder}
              value={timeValue}
              disabled={field.disabled}
              className={classNames(
                'h-full min-w-0 flex-1 bg-transparent font-mono text-code',
                'text-foreground outline-none',
                'placeholder:text-muted-foreground',
              )}
              onChange={onTimeChange}
              onBlur={commitTime}
              onKeyDown={onTimeKeyDown}
            />
          </div>
        ) }
        { children }
      </Popover.Content>
    </Popover.Root>
  );
};

DatePicker.displayName = 'DatePicker';

export default DatePicker;
