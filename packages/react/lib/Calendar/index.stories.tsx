import { useState } from 'react';
import { action } from 'storybook/actions';

import Calendar from '.';

export default { title: 'react/Calendar' };

const surface = 'w-fit rounded-lg border border-border bg-popover p-3 ' +
  'shadow-popover';

export const Basic = () => (
  <Calendar
    className={surface}
    onValueChange={action('value change')}
    onMonthChange={action('month change')}
  />
);

export const WithValue = () => (
  <Calendar
    className={surface}
    defaultValue={new Date(2026, 11, 18)}
    onValueChange={action('value change')}
  />
);

export const WithMinAndMax = () => (
  <Calendar
    className={surface}
    defaultValue={new Date(2026, 11, 16)}
    min={new Date(2026, 11, 10)}
    max={new Date(2026, 11, 24)}
    onValueChange={action('value change')}
  />
);

export const Disabled = () => (
  <Calendar
    className={surface}
    disabled
    defaultValue={new Date(2026, 11, 18)}
  />
);

export const FixedWeeks = () => (
  <Calendar
    className={surface}
    fixedWeeks
    defaultMonth={new Date(2026, 11, 1)}
  />
);

export const WeekStartsOnSunday = () => (
  <Calendar
    className={surface}
    weekStartsOn={0}
  />
);

export const WithLocale = () => (
  <Calendar
    className={surface}
    locale="fr-FR"
    previousMonthLabel="Mois précédent"
    nextMonthLabel="Mois suivant"
  />
);

export const Controlled = () => {
  const [value, setValue] = useState<Date | null>(new Date(2026, 11, 18));

  return (
    <div className="flex flex-col gap-4">
      <Calendar className={surface} value={value} onValueChange={setValue} />
      <p className="text-sm text-muted-foreground">
        { value?.toDateString() ?? 'No date' }
      </p>
    </div>
  );
};

export const LightTheme = () => (
  <div className="light bg-background p-6">
    <Calendar className={surface} defaultValue={new Date(2026, 11, 18)} />
  </div>
);
