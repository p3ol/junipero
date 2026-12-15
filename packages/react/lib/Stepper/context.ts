import { type ReactNode, createContext, use } from 'react';

export declare interface StepperContextType {
  active?: number;
  icon?: ReactNode;
}

export declare interface StepperStepContextType {
  index?: number;
}

export const StepperContext = createContext<StepperContextType>({});

export const StepperStepContext = createContext<StepperStepContextType>({});

export const useStepper = () => use(StepperContext);

export const useStepperStep = () => use(StepperStepContext);
