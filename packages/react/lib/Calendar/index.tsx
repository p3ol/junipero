import {
  type ComponentPropsWithRef,
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type FixedArray,
  addMonths,
  classNames,
  getDaysInMonth,
  startOfDay,
  startOfMonth,
  subMonths,
} from '@junipero/core';
import { useControllableState, useMergedRefs } from '@junipero/hooks';

import { ChevronLeft, ChevronRight } from '../icons';
import IconButton from '../IconButton';

export declare interface CalendarProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange'
> {
  autoFocus?: boolean;
  defaultMonth?: Date;
  defaultValue?: Date | null;
  disabled?: boolean;
  fixedWeeks?: boolean;
  locale?: string;
  max?: Date;
  min?: Date;
  month?: Date;
  monthNames?: FixedArray<string, 12>;
  nextMonthLabel?: string;
  previousMonthLabel?: string;
  value?: Date | null;
  weekDaysNames?: FixedArray<string, 7>;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  onMonthChange?(month: Date): void;
  onValueChange?(value: Date): void;
}

const isSameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

const addDays = (date: Date, amount: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

const Calendar = ({
  autoFocus,
  className,
  defaultMonth,
  defaultValue,
  disabled = false,
  fixedWeeks = false,
  locale,
  max,
  min,
  month: monthProp,
  monthNames: monthNamesProp,
  nextMonthLabel = 'Next month',
  previousMonthLabel = 'Previous month',
  ref,
  value: valueProp,
  weekDaysNames: weekDaysNamesProp,
  weekStartsOn = 1,
  onMonthChange,
  onValueChange,
  ...rest
}: CalendarProps) => {
  const titleId = useId();
  const innerRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, innerRef);
  const pendingFocus = useRef(autoFocus ?? false);
  const [today] = useState(() => startOfDay(new Date()));
  const [focusedDate, setFocusedDate] = useState<Date | null>(null);
  const [value, setValue] = useControllableState<Date | null>({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  });
  const [monthState, setMonth] = useControllableState<Date>({
    value: monthProp,
    defaultValue: startOfMonth(defaultMonth ?? value ?? today),
    onChange: onMonthChange,
  });
  const month = useMemo(() => startOfMonth(monthState), [monthState]);

  const monthNames = useMemo(() => monthNamesProp ?? (
    locale
      ? Array.from({ length: 12 }, (_, i) => new Intl
        .DateTimeFormat(locale, { month: 'long' })
        .format(new Date(2024, i, 1)))
      : ['January', 'February', 'March', 'April', 'May', 'June', 'July',
        'August', 'September', 'October', 'November', 'December']
  ), [monthNamesProp, locale]);

  const weekDaysNames = useMemo(() => weekDaysNamesProp ?? (
    locale
      ? Array.from({ length: 7 }, (_, i) => new Intl
        .DateTimeFormat(locale, { weekday: 'short' })
        .format(new Date(2024, 0, i + 1)))
      : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
  ), [weekDaysNamesProp, locale]);

  const weeks = useMemo(() => {
    const offset = (month.getDay() - weekStartsOn + 7) % 7;
    const length = fixedWeeks
      ? 42
      : Math.ceil((offset + getDaysInMonth(month)) / 7) * 7;
    const days = Array.from({ length }, (_, i) => new Date(
      month.getFullYear(), month.getMonth(), i + 1 - offset
    ));

    return Array.from({ length: length / 7 }, (_, i) => (
      days.slice(i * 7, i * 7 + 7)
    ));
  }, [month, weekStartsOn, fixedWeeks]);

  const isDayDisabled = (date: Date) =>
    disabled ||
    (!!min && date.getTime() < startOfDay(min).getTime()) ||
    (!!max && date.getTime() > startOfDay(max).getTime());

  const activeDate = [focusedDate, value, today]
    .find(d => d && isSameMonth(d, month)) ?? month;

  useEffect(() => {
    if (!pendingFocus.current) {
      return;
    }

    pendingFocus.current = false;
    innerRef.current
      ?.querySelector<HTMLButtonElement>(
        '[data-slot=calendar-day][tabindex="0"]'
      )
      ?.focus();
  });

  const goTo = (date: Date) => {
    setFocusedDate(date);
    pendingFocus.current = true;

    if (!isSameMonth(date, month)) {
      setMonth(startOfMonth(date));
    }
  };

  const onSelect = (date: Date) => {
    if (isDayDisabled(date)) {
      return;
    }

    setValue(new Date(date));
    setFocusedDate(date);

    if (!isSameMonth(date, month)) {
      setMonth(startOfMonth(date));
    }
  };

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const weekDay = (activeDate.getDay() - weekStartsOn + 7) % 7;
    const next = ({
      ArrowLeft: () => addDays(activeDate, -1),
      ArrowRight: () => addDays(activeDate, 1),
      ArrowUp: () => addDays(activeDate, -7),
      ArrowDown: () => addDays(activeDate, 7),
      Home: () => addDays(activeDate, -weekDay),
      End: () => addDays(activeDate, 6 - weekDay),
      PageUp: () => subMonths(activeDate, e.shiftKey ? 12 : 1),
      PageDown: () => addMonths(activeDate, e.shiftKey ? 12 : 1),
    } as Record<string, () => Date>)[e.key]?.();

    if (!next) {
      return;
    }

    e.preventDefault();
    goTo(next);
  };

  const previousDisabled = disabled ||
    (!!min && month.getTime() <= startOfMonth(min).getTime());
  const nextDisabled = disabled ||
    (!!max && month.getTime() >= startOfMonth(max).getTime());

  return (
    <div
      data-slot="calendar"
      data-disabled={disabled || undefined}
      { ...rest }
      ref={mergedRef}
      className={classNames('j-calendar', 'flex w-fit flex-col gap-2', className)}
    >
      <div
        data-slot="calendar-header"
        className="j-calendar-header flex w-full items-center justify-between"
      >
        <IconButton
          variant="ghost"
          size="1"
          aria-label={previousMonthLabel}
          data-slot="calendar-previous"
          className="j-calendar-previous"
          disabled={previousDisabled}
          onClick={() => setMonth(subMonths(month, 1))}
        >
          <ChevronLeft />
        </IconButton>
        <div
          id={titleId}
          aria-live="polite"
          data-slot="calendar-title"
          className="j-calendar-title text-sm font-medium text-foreground"
        >
          { monthNames[month.getMonth()] } { month.getFullYear() }
        </div>
        <IconButton
          variant="ghost"
          size="1"
          aria-label={nextMonthLabel}
          data-slot="calendar-next"
          className="j-calendar-next"
          disabled={nextDisabled}
          onClick={() => setMonth(addMonths(month, 1))}
        >
          <ChevronRight />
        </IconButton>
      </div>
      <div
        role="grid"
        aria-labelledby={titleId}
        aria-disabled={disabled || undefined}
        data-slot="calendar-grid"
        className="j-calendar-grid flex flex-col gap-2"
        onKeyDown={onGridKeyDown}
      >
        <div role="row" className="flex">
          { Array.from({ length: 7 }, (_, i) => (
            <div
              key={i}
              role="columnheader"
              data-slot="calendar-week-day"
              className={classNames(
                'j-calendar-week-day',
                'flex h-5 w-8 items-start justify-center',
                'text-xs text-muted-foreground',
              )}
            >
              { weekDaysNames[(weekStartsOn + i + 6) % 7] }
            </div>
          )) }
        </div>
        { weeks.map((week, w) => (
          <div key={w} role="row" data-slot="calendar-week" className="j-calendar-week flex">
            { week.map(date => {
              const outside = !isSameMonth(date, month);
              const selected = !outside && isSameDay(date, value);
              const isToday = !outside && isSameDay(date, today);
              const dayDisabled = isDayDisabled(date);

              return (
                <div
                  key={date.getTime()}
                  role="gridcell"
                  aria-selected={selected}
                  aria-disabled={dayDisabled || undefined}
                  className="flex"
                >
                  <button
                    type="button"
                    tabIndex={isSameDay(date, activeDate) ? 0 : -1}
                    aria-label={`${date.getDate()} ` +
                      `${monthNames[date.getMonth()]} ${date.getFullYear()}`}
                    aria-current={isToday ? 'date' : undefined}
                    aria-disabled={dayDisabled || undefined}
                    data-slot="calendar-day"
                    data-selected={selected || undefined}
                    data-today={isToday || undefined}
                    data-outside={outside || undefined}
                    data-disabled={dayDisabled || undefined}
                    className={classNames(
                      'j-calendar-day',
                      'relative flex size-8 items-center justify-center',
                      'cursor-pointer select-none rounded-md text-small',
                      'outline-none transition-colors',
                      'focus-visible:ring-2 focus-visible:ring-ring',
                      'focus-visible:ring-offset-2',
                      'focus-visible:ring-offset-background',
                      selected
                        ? 'bg-primary font-medium text-primary-foreground'
                        : isToday
                          ? 'bg-accent font-medium text-foreground'
                          : classNames(
                            'hover:bg-accent',
                            outside
                              ? 'text-muted-foreground'
                              : 'text-foreground',
                          ),
                      dayDisabled
                        ? 'pointer-events-none opacity-40'
                        : outside && 'opacity-60',
                    )}
                    onClick={() => onSelect(date)}
                    onFocus={() => setFocusedDate(date)}
                  >
                    { date.getDate() }
                  </button>
                </div>
              );
            }) }
          </div>
        )) }
      </div>
    </div>
  );
};

Calendar.displayName = 'Calendar';

export default Calendar;
