import type { ReactNode } from 'react';
import { useState } from 'react';
import { classNames } from '@junipero/core';

import type { BadgeVariant } from '../packages/react/lib';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Calendar,
  Card,
  Checkbox,
  CodeField,
  ColorField,
  Combobox,
  DatePicker,
  Dialog,
  DropdownMenu,
  Field,
  IconButton,
  Icons,
  Logo,
  Pagination,
  Popover,
  PrismBackground,
  RadioGroup,
  SegmentedControl,
  Select,
  Slider,
  Spinner,
  Stepper,
  Switch,
  Table,
  Tabs,
  Tag,
  TextField,
  Tooltip,
} from '../packages/react/lib';

export default {
  title: 'Home',
  parameters: { layout: 'fullscreen' },
};

const Tile = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <Card.Root className={classNames('mb-6 break-inside-avoid', className)}>
    { children }
  </Card.Root>
);

const SignIn = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Sign in</Card.Title>
      <Card.Description>Welcome back to your dashboard.</Card.Description>
    </Card.Header>
    <Card.Content className="flex flex-col gap-4">
      <Field.Root required>
        <Field.Label>Email</Field.Label>
        <TextField.Root type="email" placeholder="you@example.com" />
      </Field.Root>
      <Field.Root required>
        <Field.Label>Password</Field.Label>
        <TextField.Root type="password" defaultValue="correct horse" />
      </Field.Root>
      <Checkbox defaultChecked>Keep me signed in</Checkbox>
    </Card.Content>
    <Card.Footer className="justify-between">
      <Button variant="link">Forgot password?</Button>
      <Button>Sign in</Button>
    </Card.Footer>
  </Tile>
);

const Verification = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Check your inbox</Card.Title>
      <Card.Description>
        Enter the 6-digit code we just sent you.
      </Card.Description>
    </Card.Header>
    <Card.Content>
      <CodeField separator defaultValue="482" />
    </Card.Content>
    <Card.Footer className="justify-end">
      <Button variant="ghost">Resend</Button>
      <Button>Verify</Button>
    </Card.Footer>
  </Tile>
);

const metrics: Record<string, [string, string, BadgeVariant]> = {
  week: ['5.1%', '+0.9 pt', 'success'],
  month: ['4.8%', '+0.6 pt', 'success'],
  year: ['4.2%', '−0.3 pt', 'danger'],
};

const Metric = () => {
  const [period, setPeriod] = useState('month');
  const [rate, delta, variant] = metrics[period];

  return (
    <Tile className="relative isolate overflow-hidden">
      <PrismBackground
        intensity="soft"
        seed={period}
        className="top-1/2 -right-24 size-72 -translate-y-1/2"
      />
      <Card.Header>
        <Card.Title>Conversion rate</Card.Title>
        <Card.Description>Across every paywall</Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <span className="font-display text-display font-medium">
            { rate }
          </span>
          <Badge variant={variant}>{ delta }</Badge>
        </div>
        <SegmentedControl.Root
          aria-label="Period"
          size="1"
          className="self-start"
          value={period}
          onValueChange={setPeriod}
        >
          <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
          <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
          <SegmentedControl.Item value="year">Year</SegmentedControl.Item>
        </SegmentedControl.Root>
      </Card.Content>
    </Tile>
  );
};

const OfferSettings = () => (
  <Tile>
    <Card.Header>
      <Card.Title>New offer</Card.Title>
      <Card.Description>Shown to readers who hit the paywall.</Card.Description>
    </Card.Header>
    <Card.Content>
      <Tabs.Root defaultValue="general">
        <Tabs.List>
          <Tabs.Trigger value="general">General</Tabs.Trigger>
          <Tabs.Trigger value="pricing">Pricing</Tabs.Trigger>
          <Tabs.Trigger value="style">Style</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="general" className="flex flex-col gap-4">
          <Field.Root>
            <Field.Label>Name</Field.Label>
            <TextField.Root defaultValue="Premium annual" />
            <Field.Description>
              Only visible inside your team.
            </Field.Description>
          </Field.Root>
          <Field.Root>
            <Field.Label>Audience</Field.Label>
            <Combobox.Root
              multiple
              placeholder="Add a segment"
              defaultValue={['Sport', 'Newsletter']}
              options={['Sport', 'Newsletter', 'Politics', 'Culture', 'Tech']}
            />
          </Field.Root>
          <Switch defaultChecked>Active on publish</Switch>
        </Tabs.Content>
        <Tabs.Content value="pricing" className="flex flex-col gap-4">
          <Field.Root>
            <Field.Label>Billing</Field.Label>
            <RadioGroup.Root defaultValue="yearly">
              <RadioGroup.Item value="monthly" description="€9.99 / month">
                Monthly
              </RadioGroup.Item>
              <RadioGroup.Item value="yearly" description="€99 / year">
                Yearly
              </RadioGroup.Item>
            </RadioGroup.Root>
          </Field.Root>
          <Field.Root>
            <Field.Label>Trial discount</Field.Label>
            <Slider defaultValue={30} parseTitle={v => `${v} %`} />
          </Field.Root>
        </Tabs.Content>
        <Tabs.Content value="style" className="flex flex-col gap-4">
          <Field.Root>
            <Field.Label>Brand color</Field.Label>
            <ColorField defaultValue="#5A6BFF" />
          </Field.Root>
          <Field.Root>
            <Field.Label>Layout</Field.Label>
            <Select.Root defaultValue="banner">
              <Select.Trigger className="w-full">
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="banner">Banner</Select.Item>
                <Select.Item value="modal">Modal</Select.Item>
                <Select.Item value="inline">Inline</Select.Item>
              </Select.Content>
            </Select.Root>
          </Field.Root>
        </Tabs.Content>
      </Tabs.Root>
    </Card.Content>
    <Card.Footer className="justify-end">
      <Button variant="secondary">Save draft</Button>
      <Button>Publish</Button>
    </Card.Footer>
  </Tile>
);

const Schedule = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Schedule</Card.Title>
      <Card.Description>Pick when the campaign goes live.</Card.Description>
    </Card.Header>
    <Card.Content className="flex flex-col gap-4">
      <Calendar
        className="self-center"
        defaultValue={new Date(2026, 11, 18)}
      />
      <Field.Root>
        <Field.Label>Ends on</Field.Label>
        <DatePicker locale="en-GB" placeholder="No end date" />
      </Field.Root>
    </Card.Content>
  </Tile>
);

const paywalls: [string, string, BadgeVariant, string][] = [
  ['Premium annual', 'Active', 'success', '6,170'],
  ['Sport newsletter', 'Active', 'success', '2,233'],
  ['Subscriber win-back', 'Paused', 'warning', '412'],
  ['Discovery offer', 'Draft', 'default', '—'],
];

const Paywalls = () => (
  <Tile className="overflow-hidden">
    <Card.Header>
      <Breadcrumb.Root>
        <Breadcrumb.Item href="#">Access</Breadcrumb.Item>
        <Breadcrumb.Item>Paywalls</Breadcrumb.Item>
      </Breadcrumb.Root>
    </Card.Header>
    <div className="overflow-x-auto">
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>Paywall</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Status</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell numeric>Conversions</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell className="w-12" />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          { paywalls.map(([name, status, variant, conversions]) => (
            <Table.Row key={name}>
              <Table.Cell className="font-medium">{ name }</Table.Cell>
              <Table.Cell>
                <Badge variant={variant}>{ status }</Badge>
              </Table.Cell>
              <Table.Cell numeric>{ conversions }</Table.Cell>
              <Table.Cell>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <IconButton variant="ghost" size="1" aria-label="Actions">
                      <Icons.Ellipsis />
                    </IconButton>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content align="end">
                    <DropdownMenu.Item>
                      Edit
                      <DropdownMenu.Shortcut>⌘E</DropdownMenu.Shortcut>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item>
                      Duplicate
                      <DropdownMenu.Shortcut>⌘D</DropdownMenu.Shortcut>
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item>Archive</DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </Table.Cell>
            </Table.Row>
          )) }
        </Table.Body>
      </Table.Root>
    </div>
    <Pagination.Root aria-label="Pagination" total={24} pageSize={4}>
      <Pagination.Summary>
        { ({ from, to, total }) => `${from}–${to} of ${total}` }
      </Pagination.Summary>
      <Pagination.Controls>
        <Pagination.Previous aria-label="Previous page" />
        <Pagination.Next aria-label="Next page" />
      </Pagination.Controls>
    </Pagination.Root>
  </Tile>
);

const Notifications = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Notifications</Card.Title>
    </Card.Header>
    <Card.Content className="flex flex-col gap-3">
      <Alert.Root variant="success">
        <Alert.Icon />
        <Alert.Title>Offer published</Alert.Title>
        <Alert.Description>
          Readers will see it on their next visit.
        </Alert.Description>
        <Alert.Close />
      </Alert.Root>
      <Alert.Root variant="warning">
        <Alert.Icon />
        <Alert.Title>Stripe webhook is failing</Alert.Title>
        <Alert.Close />
      </Alert.Root>
      <div className="flex flex-col gap-3 pt-2">
        <Checkbox defaultChecked description="Every Monday at 9am.">
          Weekly summary
        </Checkbox>
        <Checkbox description="When a paywall drops below its target.">
          Conversion alerts
        </Checkbox>
      </div>
    </Card.Content>
  </Tile>
);

const Onboarding = () => (
  <Card.Root>
    <Card.Content
      className="flex flex-wrap items-center justify-between gap-8"
    >
      <div className="flex flex-col gap-1">
        <span
          className="font-mono text-overline text-muted-foreground uppercase"
        >
          Step 3 of 4
        </span>
        <span className="font-display text-title">
          Set up your first paywall
        </span>
      </div>
      <Stepper.Root active={2}>
        <Stepper.Step title="Offer" />
        <Stepper.Step title="Targeting" />
        <Stepper.Step title="Style" />
        <Stepper.Step title="Publish" />
      </Stepper.Root>
    </Card.Content>
    <Card.Footer className="justify-between">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner size={16} />
        Saving…
      </span>
      <Button variant="outline">Continue</Button>
    </Card.Footer>
  </Card.Root>
);

const Actions = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Actions</Card.Title>
      <Card.Description>Buttons, overlays and tooltips.</Card.Description>
    </Card.Header>
    <Card.Content className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
        <Button loading>Loading</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button variant="outline">Open dialog</Button>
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
              <Dialog.Close asChild>
                <Button>Save</Button>
              </Dialog.Close>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
        <Popover.Root>
          <Popover.Trigger asChild>
            <Button variant="outline">Popover</Button>
          </Popover.Trigger>
          <Popover.Content className="w-64 text-sm">
            Readers will see the new offer on their next visit.
          </Popover.Content>
        </Popover.Root>
        <Tooltip.Provider>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <IconButton variant="ghost" aria-label="More info">
                <Icons.Info />
              </IconButton>
            </Tooltip.Trigger>
            <Tooltip.Content>More info</Tooltip.Content>
          </Tooltip.Root>
        </Tooltip.Provider>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge>Default</Badge>
        <Badge variant="solid">Solid</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="danger">Danger</Badge>
        <Tag onRemove={() => {}}>Sport</Tag>
      </div>
    </Card.Content>
  </Tile>
);

const products: Logo.LogoLockupProps[] = [
  { product: 'poool' },
  { product: 'access' },
  { product: 'engage' },
  { product: 'flow' },
  { product: 'split' },
  { product: 'pages' },
  { product: 'junipero' },
  { product: 'konqueror' },
  { product: 'darwin' },
  { product: 'darwin', cx: true },
];

const Brand = () => (
  <Card.Root>
    <Card.Header>
      <Card.Title>Company & products</Card.Title>
      <Card.Description>Logos, lockups and fold tiles.</Card.Description>
    </Card.Header>
    <Card.Content className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end gap-x-12 gap-y-6">
        <Logo.Wordmark size={40} />
        <Logo.Wordmark product="darwin" size={40} />
        <Logo.Wordmark product="darwin" cx size={40} />
      </div>
      <div
        className={classNames(
          'grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3',
          'xl:grid-cols-5',
        )}
      >
        { products.map(props => (
          <Logo.Lockup
            key={props.product + (props.cx ? '-cx' : '')}
            size={32}
            { ...props }
          />
        )) }
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        { (['poool', 'access', 'junipero'] as const).map(product => (
          <Logo.Fold key={product} product={product} />
        )) }
      </div>
    </Card.Content>
  </Card.Root>
);

export const Home = () => (
  <div className="min-h-screen overflow-x-clip">
    <div
      className={classNames(
        'relative isolate mx-auto flex max-w-[1240px] flex-col gap-10 px-6',
        'py-10',
      )}
    >
      <PrismBackground
        blur={140}
        seed={Math.random()}
        className={classNames(
          '-top-72 -right-1/2 h-[720px] w-[min(1080px,100%)]',
        )}
      />
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-3">
          <Logo.Lockup product="junipero" size={32} />
          <p className="max-w-xl text-muted-foreground">
            Accessible React components built on Radix primitives and styled
            with Tailwind. Switch between dark and light with the toolbar theme
            picker.
          </p>
        </div>
        <Badge variant="outline">v4</Badge>
      </header>
      <Onboarding />
      <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
        <SignIn />
        <Metric />
        <Schedule />
        <OfferSettings />
        <Notifications />
        <Paywalls />
        <Verification />
        <Actions />
      </div>
      <Brand />
    </div>
  </div>
);
