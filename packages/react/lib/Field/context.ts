import { createContext, use } from 'react';

export declare interface FieldState {
  valid: boolean;
  dirty: boolean;
  focused: boolean;
}

export declare interface FieldContextType extends FieldState {
  id: string;
  labelId: string;
  descriptionId: string;
  messageId: string;
  disabled?: boolean;
  required?: boolean;
  invalid: boolean;
  hasMessage: boolean;
  setHasMessage(hasMessage: boolean): void;
  update(state: Partial<FieldState>): void;
}

export const FieldContext = createContext<FieldContextType | null>(null);

export const useField = () => use(FieldContext);
