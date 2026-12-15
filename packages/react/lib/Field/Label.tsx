import Label, { type LabelProps } from '../Label';
import { useField } from './context';

export declare interface FieldLabelProps extends LabelProps {}

const FieldLabel = (props: FieldLabelProps) => {
  const field = useField();

  return <Label id={field?.labelId} htmlFor={field?.id} { ...props } />;
};

FieldLabel.displayName = 'Field.Label';

export default FieldLabel;
