import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '@junipero/core';

import { useStepper, useStepperStep } from './context';
import { Check } from '../icons';

export declare type StepStatus = 'done' | 'current' | 'upcoming';

export declare interface StepObject {
  title: ReactNode;
  content?: ReactNode;
  icon?: ReactNode;
}

export declare interface StepperStepProps
  extends Omit<ComponentPropsWithRef<'li'>, 'title'> {
  icon?: ReactNode;
  index?: number;
  status?: StepStatus;
  title?: ReactNode;
}

const StepperStep = ({
  children,
  className,
  icon,
  index: indexProp,
  status: statusProp,
  title,
  ...rest
}: StepperStepProps) => {
  const { active = 0, icon: defaultIcon } = useStepper();
  const { index: contextIndex } = useStepperStep();
  const index = indexProp ?? contextIndex ?? 0;
  const status = statusProp ?? (
    index < active ? 'done' : index === active ? 'current' : 'upcoming'
  );

  return (
    <li
      data-slot="stepper-step"
      data-state={status}
      aria-current={status === 'current' ? 'step' : undefined}
      { ...rest }
      className={classNames('j-stepper-step', 'flex items-start', className)}
    >
      { index > 0 && (
        <div
          aria-hidden="true"
          data-slot="stepper-connector"
          className="j-stepper-connector flex shrink-0 flex-col pt-[11px]"
        >
          <div
            className={classNames(
              'h-0.5 w-12',
              status === 'done' || index <= active
                ? 'bg-primary'
                : 'bg-border',
            )}
          />
        </div>
      ) }
      <div className="flex w-30 flex-col items-center gap-2 text-center">
        <div
          data-slot="stepper-indicator"
          className={classNames(
            'j-stepper-indicator',
            'flex size-6 shrink-0 items-center justify-center overflow-hidden',
            'rounded-full text-small font-medium',
            {
              done: 'bg-primary text-primary-foreground',
              current: 'border-2 border-primary bg-background text-foreground',
              upcoming: 'border border-input bg-background ' +
                'text-muted-foreground',
            }[status],
          )}
        >
          { status === 'done'
            ? icon ?? defaultIcon ?? <Check size={14} />
            : index + 1 }
        </div>
        { (title || children) && (
          <div className="flex flex-col gap-0.5">
            { title && (
              <span
                data-slot="stepper-title"
                className={classNames(
                  'j-stepper-title',
                  'text-small whitespace-nowrap',
                  status === 'current' && 'font-medium',
                  status === 'upcoming'
                    ? 'text-muted-foreground'
                    : 'text-foreground',
                )}
              >
                { title }
              </span>
            ) }
            { children && (
              <span
                data-slot="stepper-description"
                className="j-stepper-description text-xs text-muted-foreground"
              >
                { children }
              </span>
            ) }
          </div>
        ) }
      </div>
    </li>
  );
};

StepperStep.displayName = 'Stepper.Step';

export default StepperStep;
