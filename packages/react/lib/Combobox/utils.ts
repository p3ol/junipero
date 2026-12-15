import { exists } from '@junipero/core';

import type { FieldValidateFlags } from '../Field/useFieldState';

export declare type ComboboxValue =
  | string | number | boolean | object | null;

export declare interface ComboboxOptionObject {
  title?: string;
  value?: ComboboxValue;
}

export declare type ComboboxOption = ComboboxValue | ComboboxOptionObject;

export declare interface ComboboxGroupObject {
  title?: string;
  options?: ComboboxOption[];
}

export declare type ComboboxEntry = ComboboxOption | ComboboxGroupObject;

export declare interface ComboboxTitleFlags {
  isTag?: boolean;
  isValue?: boolean;
  isOption?: boolean;
  isGroup?: boolean;
}

export declare interface ComboboxValidateFlags extends FieldValidateFlags {
  multiple: boolean;
}

const isObject = (o: unknown): o is Record<string, unknown> =>
  !!o && typeof o === 'object' && !Array.isArray(o);

export const isGroup = (o: unknown): o is ComboboxGroupObject =>
  isObject(o) && Array.isArray(o.options);

export const flattenEntries = (entries: ComboboxEntry[] = []) =>
  entries.flatMap(o => isGroup(o) ? o.options ?? [] : [o]);

export const defaultParseTitle = (
  o: ComboboxEntry,
): string => isObject(o) && 'title' in o
  ? String(o.title ?? '')
  : o?.toString?.() ?? '';

export const defaultParseValue = (o: ComboboxEntry): ComboboxValue =>
  isObject(o) && 'value' in o ? o.value as ComboboxValue : o;

export const defaultComboboxValidate = (
  value: ComboboxValue | ComboboxValue[],
  { required, multiple }: ComboboxValidateFlags,
) => (
  multiple
    ? Array.isArray(value) && value.length > 0
    : exists(value) && value !== ''
) || !required;
