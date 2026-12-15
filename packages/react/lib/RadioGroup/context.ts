import { createContext, use } from 'react';

export declare type RadioGroupValue =
  | string
  | number
  | boolean
  | object
  | null;

export declare type RadioGroupVariant = 'default' | 'boxed';

export declare interface RadioGroupContextType {
  disabled: boolean;
  variant: RadioGroupVariant;
  register(key: string, value: RadioGroupValue): () => void;
}

export const RadioGroupContext = createContext<RadioGroupContextType | null>(
  null
);

export const useRadioGroup = () => use(RadioGroupContext);

export const getRadioGroupValueKey = (value?: RadioGroupValue) => {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};
