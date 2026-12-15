import type { BadgeVariant } from '.';
import Badge from '.';

export default { title: 'react/Badge' };

const variants: BadgeVariant[] = [
  'default', 'outline', 'solid', 'success', 'warning', 'danger', 'info',
];

export const Basic = () => (
  <div className="flex gap-2">
    { variants.map(v => <Badge key={v} variant={v}>Badge</Badge>) }
  </div>
);
