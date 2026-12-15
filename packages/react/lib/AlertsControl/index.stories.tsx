import type { AlertVariant } from '../Alert';
import Alerts from '../Alerts';
import Button from '../Button';
import AlertsControl, { useAlerts } from '.';

export default { title: 'react/AlertsControl' };

const variants: AlertVariant[] = [
  'default', 'info', 'success', 'warning', 'danger',
];

const Comp = () => {
  const { add } = useAlerts();

  return (
    <div className="flex w-[560px] flex-col gap-4">
      <div className="flex gap-2">
        { variants.map(v => (
          <Button
            key={v}
            variant="outline"
            onClick={() => add({
              type: v,
              duration: 5000,
              title: 'Title',
              content: 'Content',
            })}
          >
            Add { v } alert
          </Button>
        )) }
      </div>
      <Alerts />
    </div>
  );
};

export const Basic = () => (
  <AlertsControl>
    <Comp />
  </AlertsControl>
);

export const Persistent = () => (
  <AlertsControl
    alerts={[
      { title: 'Payment failed', content: 'Update your card.', type: 'danger' },
      { title: 'Draft saved', type: 'success', dismissible: false },
    ]}
  >
    <Alerts className="w-[560px]" />
  </AlertsControl>
);
