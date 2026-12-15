import { action } from 'storybook/actions';

import * as Field from '../Field';
import * as TextField from '../TextField';
import Button from '../Button';
import * as Dialog from '.';

export default { title: 'react/Dialog' };

export const Basic = () => (
  <Dialog.Root onOpenChange={action('openChange')}>
    <Dialog.Trigger asChild>
      <Button variant="outline">Rename paywall</Button>
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Rename paywall</Dialog.Title>
        <Dialog.Description>
          Readers won&apos;t see this name.
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>
        <Field.Root>
          <Field.Label>Name</Field.Label>
          <TextField.Root defaultValue="Premium annual" />
          <Field.Description>60 characters max.</Field.Description>
        </Field.Root>
      </Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button variant="secondary">Cancel</Button>
        </Dialog.Close>
        <Button onClick={action('save')}>Save</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
);

export const WithPageBehind = () => (
  <div className="flex w-[720px] flex-col gap-6 p-6">
    { [1, 2, 3, 4].map(i => (
      <div key={i} className="h-14 rounded-lg border border-border bg-card" />
    )) }
    <Dialog.Root defaultOpen>
      <Dialog.Trigger asChild>
        <Button variant="outline" className="self-start">Open</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Rename paywall</Dialog.Title>
          <Dialog.Description>
            Readers won&apos;t see this name.
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <TextField.Root defaultValue="Premium annual" />
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button variant="secondary">Cancel</Button>
          </Dialog.Close>
          <Button>Save</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  </div>
);

const OpenButton = () => {
  const dialog = Dialog.useDialog();

  return <Button variant="outline" onClick={dialog?.open}>Open me</Button>;
};

const CloseButton = () => {
  const dialog = Dialog.useDialog();

  return <Button onClick={dialog?.close}>Close me</Button>;
};

export const ControlledFromContext = () => (
  <Dialog.Root onOpenChange={action('openChange')}>
    <OpenButton />
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Controlled with useDialog()</Dialog.Title>
      </Dialog.Header>
      <Dialog.Footer>
        <CloseButton />
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
);

export const Panel = () => (
  <Dialog.Root onOpenChange={action('openChange')}>
    <Dialog.Trigger asChild>
      <Button variant="outline">Open panel</Button>
    </Dialog.Trigger>
    <Dialog.Content variant="panel">
      <Dialog.Header>
        <Dialog.Title>Paywall settings</Dialog.Title>
        <Dialog.Description>Side panel variant.</Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>Content</Dialog.Body>
    </Dialog.Content>
  </Dialog.Root>
);

export const Fullscreen = () => (
  <Dialog.Root onOpenChange={action('openChange')}>
    <Dialog.Trigger asChild>
      <Button variant="outline">Open fullscreen</Button>
    </Dialog.Trigger>
    <Dialog.Content variant="fullscreen">
      <Dialog.Header>
        <Dialog.Title>Edit paywall</Dialog.Title>
        <Dialog.Description>Fullscreen variant.</Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>Content</Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button variant="secondary">Cancel</Button>
        </Dialog.Close>
        <Button>Save</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
);

export const Confirmation = () => (
  <Dialog.Root onOpenChange={action('openChange')}>
    <Dialog.Trigger asChild>
      <Button variant="destructive">Delete paywall</Button>
    </Dialog.Trigger>
    <Dialog.Content role="alertdialog" closable={false}>
      <Dialog.Header>
        <Dialog.Title>Delete paywall?</Dialog.Title>
        <Dialog.Description>
          Premium annual will stop showing to readers. This can&apos;t be
          undone.
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button variant="secondary">Cancel</Button>
        </Dialog.Close>
        <Dialog.Close asChild>
          <Button variant="destructive" onClick={action('delete')}>
            Delete
          </Button>
        </Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
);

export const NonClosable = () => (
  <Dialog.Root onOpenChange={action('openChange')}>
    <Dialog.Trigger asChild>
      <Button variant="outline">Open me</Button>
    </Dialog.Trigger>
    <Dialog.Content closable={false}>
      <Dialog.Header>
        <Dialog.Title>Not closable</Dialog.Title>
        <Dialog.Description>
          Escape and overlay clicks are ignored.
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close asChild>
          <Button>Close me</Button>
        </Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
);

export const Disabled = () => (
  <Dialog.Root disabled>
    <Dialog.Trigger asChild>
      <Button variant="outline">Can&apos;t open me</Button>
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Title>Never visible</Dialog.Title>
    </Dialog.Content>
  </Dialog.Root>
);
