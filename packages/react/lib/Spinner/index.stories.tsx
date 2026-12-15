import Spinner from '.';

export default { title: 'react/Spinner' };

export const Basic = () => (
  <div className="flex items-center gap-6 text-foreground">
    <Spinner size={16} />
    <Spinner size={20} />
    <Spinner size={24} />
    <Spinner size={32} />
  </div>
);
