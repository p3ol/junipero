import { act } from '@testing-library/react';

export const focus = async (
  elmt: HTMLElement
) => await act(async () => Promise.resolve(elmt.focus()));

export const blur = async (
  elmt: HTMLElement
) => await act(async () => Promise.resolve(elmt.blur()));

export const reset = async (
  elmt: HTMLFormElement
) => await act(async () => Promise.resolve(elmt.reset()));

export const sleep = async (ms: number): Promise<any> => await act(async () =>
  new Promise(resolve => setTimeout(resolve, ms))
);
