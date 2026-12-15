import type { ComponentPropsWithRef } from 'react';
import { Group } from '@radix-ui/react-select';

export declare interface SelectGroupProps
  extends ComponentPropsWithRef<typeof Group> {}

const SelectGroup = (props: SelectGroupProps) => (
  <Group data-slot="select-group" { ...props } />
);

SelectGroup.displayName = 'Select.Group';

export default SelectGroup;
