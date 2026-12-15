import Tag from '.';

export default { title: 'react/Tag' };

export const Basic = () => (
  <div className="flex gap-2">
    <Tag onRemove={() => {}}>Sport</Tag>
    <Tag>Sport</Tag>
  </div>
);
