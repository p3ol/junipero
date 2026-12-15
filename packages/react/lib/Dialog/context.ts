import { createContext, use } from 'react';
import { type OpenState } from '@junipero/hooks';

export declare interface DialogContextType extends OpenState {}

export const DialogContext = createContext<DialogContextType | null>(null);

export const useDialog = () => use(DialogContext);
