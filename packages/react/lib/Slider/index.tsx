import {
  type ComponentPropsWithRef,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { classNames, ensureMinMax, getFloatPrecision } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';
import * as RadixSlider from '@radix-ui/react-slider';

import {
  type FieldStateProps,
  useFieldState,
  useFormResetGuard,
} from '../Field/context';

export declare type SliderValue = number | number[];

export declare interface SliderProps extends Omit<
  ComponentPropsWithRef<typeof RadixSlider.Root>,
  'value' | 'defaultValue' | 'onValueChange' | 'onValueCommit'
>, FieldStateProps<SliderValue> {
  maxValue?: number;
  minValue?: number;
  tooltipEnabled?: boolean;
  onValueCommit?(value: SliderValue): void;
  parseTitle?(value: number): ReactNode;
}

const Slider = ({
  className,
  defaultValue,
  disabled,
  form,
  id,
  invalid,
  max = 100,
  maxValue = max,
  min = 0,
  minValue = min,
  ref,
  required,
  step = 1,
  tooltipEnabled = true,
  value: valueProp,
  onBlur,
  onFocus,
  onLostPointerCapture,
  onPointerDown,
  onPointerUp,
  onValidate = () => true,
  onValueChange,
  onValueCommit,
  parseTitle = v => v,
  ...rest
}: SliderProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const mergedRef = useMergedRefs(ref, rootRef);
  const formRef = useRef({
    get form () {
      return (form
        ? document.getElementById(form)
        : rootRef.current?.closest('form')) as HTMLFormElement | null;
    },
  });
  const resettingRef = useFormResetGuard();
  const [moving, setMoving] = useState(false);
  const field = useFieldState<SliderValue>({
    defaultValue: defaultValue ?? min,
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate,
    onValueChange,
  }, formRef);
  const isRange = Array.isArray(field.value);
  const precision = getFloatPrecision(step);

  const normalize = (v: number) => parseFloat(ensureMinMax(
    Math.round((v - min) / step) * step + min,
    Math.max(min, minValue),
    Math.min(max, maxValue),
  ).toFixed(precision));

  const values = (isRange
    ? field.value as number[]
    : [field.value as number ?? min]
  ).map(normalize);

  const toValue = (next: number[]) => isRange ? next : next[0];

  const onValueChange_ = (next: number[]) => {
    if (resettingRef.current) {
      return;
    }

    const normalized = next.map(normalize);

    if (normalized.join() !== values.join()) {
      field.setValue(toValue(normalized));
    }
  };

  const onPointerDown_ = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button === 0 && !field.disabled) {
      setMoving(true);
    }

    onPointerDown?.(e);
  };

  const onPointerUp_ = (e: PointerEvent<HTMLSpanElement>) => {
    setMoving(false);
    onPointerUp?.(e);
  };

  const onLostPointerCapture_ = (e: PointerEvent<HTMLSpanElement>) => {
    setMoving(false);
    onLostPointerCapture?.(e);
  };

  const onFocus_ = (e: FocusEvent<HTMLSpanElement>) => {
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLSpanElement>) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node)) {
      field.setFocused(false);
    }

    onBlur?.(e);
  };

  return (
    <RadixSlider.Root
      data-slot="slider"
      data-moving={moving ? '' : undefined}
      data-invalid={field.controlProps['data-invalid']}
      data-dirty={field.controlProps['data-dirty']}
      { ...rest }
      ref={mergedRef}
      form={form}
      min={min}
      max={max}
      step={step}
      disabled={field.disabled}
      value={values}
      className={classNames(
        'j-slider',
        'group/slider relative flex h-4 w-full touch-none items-center',
        'select-none data-[disabled]:opacity-50',
        'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-4',
        'data-[orientation=vertical]:flex-col',
        className,
      )}
      onValueChange={onValueChange_}
      onValueCommit={next => onValueCommit?.(toValue(next.map(normalize)))}
      onPointerDown={onPointerDown_}
      onPointerUp={onPointerUp_}
      onLostPointerCapture={onLostPointerCapture_}
      onFocus={onFocus_}
      onBlur={onBlur_}
    >
      <RadixSlider.Track
        data-slot="slider-track"
        className={classNames(
          'j-slider-track',
          'relative h-1 w-full grow overflow-hidden rounded-full bg-muted',
          'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1',
        )}
      >
        <RadixSlider.Range
          data-slot="slider-range"
          className={classNames(
            'j-slider-range',
            'absolute h-full rounded-full bg-primary',
            'data-[orientation=vertical]:w-full',
          )}
        />
      </RadixSlider.Track>
      { values.map((v, index) => (
        <RadixSlider.Thumb
          key={index}
          data-slot="slider-thumb"
          id={index === 0 ? field.controlProps.id : undefined}
          aria-invalid={field.controlProps['aria-invalid']}
          aria-describedby={field.controlProps['aria-describedby']}
          className={classNames(
            'j-slider-thumb',
            'group/thumb relative block size-4 cursor-grab rounded-full',
            'border-2 border-primary bg-background outline-none',
            'transition-colors focus-visible:ring-2 focus-visible:ring-ring',
            'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            'group-data-[invalid]/slider:border-danger',
            'group-data-[moving]/slider:cursor-grabbing',
            'data-[disabled]:cursor-not-allowed',
          )}
        >
          { tooltipEnabled && !field.disabled && (
            <span
              aria-hidden="true"
              data-slot="slider-tooltip"
              className={classNames(
                'j-slider-tooltip',
                'pointer-events-none absolute bottom-full left-1/2 mb-2',
                '-translate-x-1/2 rounded-md bg-primary px-2.5 py-[5px]',
                'text-xs whitespace-nowrap text-primary-foreground',
                'opacity-0 transition-opacity',
                'group-focus-visible/thumb:opacity-100',
                'group-data-[moving]/slider:group-focus/thumb:opacity-100',
              )}
            >
              { parseTitle(v) }
            </span>
          ) }
        </RadixSlider.Thumb>
      )) }
    </RadixSlider.Root>
  );
};

Slider.displayName = 'Slider';

export default Slider;
