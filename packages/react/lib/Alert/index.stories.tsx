import { useState } from 'react';

import type { AlertVariant } from '.';
import Button from '../Button';
import * as Alert from '.';

export default { title: 'react/Alert' };

const variants: AlertVariant[] = [
  'default', 'info', 'success', 'warning', 'danger',
];

export const Basic = () => (
  <div className="flex w-[560px] flex-col gap-4">
    { variants.map(v => (
      <Alert.Root key={v} variant={v}>
        <Alert.Icon />
        <Alert.Title>Offer published</Alert.Title>
        <Alert.Description>
          Readers will see the new offer on their next visit.
        </Alert.Description>
        <Alert.Close />
      </Alert.Root>
    )) }
  </div>
);

export const WithoutDescription = () => (
  <div className="flex w-[560px] flex-col gap-4">
    { variants.map(v => (
      <Alert.Root key={v} variant={v}>
        <Alert.Icon />
        <Alert.Title>Offer published</Alert.Title>
        <Alert.Close />
      </Alert.Root>
    )) }
  </div>
);

export const NotDismissible = () => (
  <div className="flex w-[560px] flex-col gap-4">
    { variants.map(v => (
      <Alert.Root key={v} variant={v}>
        <Alert.Icon />
        <Alert.Title>Offer published</Alert.Title>
        <Alert.Description>
          Readers will see the new offer on their next visit.
        </Alert.Description>
      </Alert.Root>
    )) }
  </div>
);

export const WithoutIcon = () => (
  <Alert.Root className="w-[560px]">
    <Alert.Title>Offer published</Alert.Title>
    <Alert.Description>
      Readers will see the new offer on their next visit.
    </Alert.Description>
    <Alert.Close />
  </Alert.Root>
);

export const CustomIcon = () => (
  <Alert.Root className="w-[560px]" variant="info">
    <Alert.Icon>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2v20" />
        <path d="M2 12h20" />
      </svg>
    </Alert.Icon>
    <Alert.Title>Offer published</Alert.Title>
    <Alert.Close />
  </Alert.Root>
);

export const AutoDismiss = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex w-[560px] flex-col items-start gap-4">
      <Button
        variant="outline"
        disabled={open}
        onClick={() => setOpen(true)}
      >
        Show again
      </Button>
      <Alert.Root
        variant="success"
        lifespan={3000}
        open={open}
        onOpenChange={setOpen}
      >
        <Alert.Icon />
        <Alert.Title>Saved</Alert.Title>
        <Alert.Description>
          This alert closes after 3 seconds.
        </Alert.Description>
        <Alert.Close />
      </Alert.Root>
    </div>
  );
};
