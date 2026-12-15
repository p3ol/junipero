import { useState } from 'react';

import type { ToastVariant } from '.';
import Button from '../Button';
import * as Toast from '.';

export default { title: 'react/Toast' };

const variants: ToastVariant[] = [
  'default', 'success', 'danger', 'info', 'warning',
];

export const Basic = () => {
  const [open, setOpen] = useState(false);

  return (
    <Toast.Provider>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show toast
      </Button>
      <Toast.Root open={open} onOpenChange={setOpen}>
        <Toast.Icon />
        <Toast.Title>Offer archived</Toast.Title>
        <Toast.Description>
          You can restore it from the archive.
        </Toast.Description>
        <Toast.Action altText="Undo archive">Undo</Toast.Action>
        <Toast.Close />
      </Toast.Root>
      <Toast.Viewport />
    </Toast.Provider>
  );
};

export const Variants = () => (
  <Toast.Provider duration={Infinity}>
    { variants.map(v => (
      <Toast.Root key={v} variant={v}>
        <Toast.Icon />
        <Toast.Title>Offer archived</Toast.Title>
        <Toast.Description>
          You can restore it from the archive.
        </Toast.Description>
        <Toast.Action altText="Undo archive">Undo</Toast.Action>
        <Toast.Close />
      </Toast.Root>
    )) }
    <Toast.Viewport />
  </Toast.Provider>
);

export const WithoutAction = () => (
  <Toast.Provider duration={Infinity}>
    { variants.map(v => (
      <Toast.Root key={v} variant={v}>
        <Toast.Icon />
        <Toast.Title>Offer archived</Toast.Title>
        <Toast.Description>
          You can restore it from the archive.
        </Toast.Description>
        <Toast.Close />
      </Toast.Root>
    )) }
    <Toast.Viewport />
  </Toast.Provider>
);

export const TitleOnly = () => (
  <Toast.Provider duration={Infinity}>
    <Toast.Root variant="success">
      <Toast.Icon />
      <Toast.Title>Changes saved</Toast.Title>
      <Toast.Close />
    </Toast.Root>
    <Toast.Viewport />
  </Toast.Provider>
);

export const Positions = () => (
  <Toast.Provider duration={Infinity} swipeDirection="up">
    <Toast.Root>
      <Toast.Title>Top center</Toast.Title>
      <Toast.Close />
    </Toast.Root>
    <Toast.Viewport position="top-center" />
  </Toast.Provider>
);
