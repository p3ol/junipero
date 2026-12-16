import {
  type ComponentPropsWithRef,
  type ReactNode,
  Children,
  useMemo,
} from 'react';
import { classNames } from '@junipero/core';

import {
  type StepperContextType,
  StepperContext,
  StepperStepContext,
} from './context';
import Step, { type StepObject } from './Step';

export declare interface StepperRootProps extends ComponentPropsWithRef<'ol'> {
  active?: number;
  icon?: ReactNode;
  steps?: StepObject[];
}

const StepperRoot = ({
  active = 0,
  children,
  className,
  icon,
  steps,
  ...rest
}: StepperRootProps) => {
  const context = useMemo<StepperContextType>(() => ({
    active,
    icon,
  }), [active, icon]);

  return (
    <StepperContext value={context}>
      <ol
        data-slot="stepper"
        { ...rest }
        className={classNames('j-stepper', 'flex items-start', className)}
      >
        { steps
          ? steps.map((step, i) => (
            <Step key={i} index={i} title={step.title} icon={step.icon}>
              { step.content }
            </Step>
          ))
          : Children.toArray(children).map((child, i) => (
            <StepperStepContext key={i} value={{ index: i }}>
              { child }
            </StepperStepContext>
          )) }
      </ol>
    </StepperContext>
  );
};

StepperRoot.displayName = 'Stepper.Root';

export default StepperRoot;
