import type { ReactNode } from 'react';
import { useState } from 'react';
import { classNames } from '@junipero/core';

import type { BadgeVariant } from '../packages/react/lib';
import LogoGrain from '../packages/react/lib/Logo/Grain';
import {
  Alert,
  Avatar,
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

const portrait = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
  '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#8f1aff"/>' +
  '<stop offset="1" stop-color="#00b4e0"/></linearGradient></defs>' +
  '<rect width="64" height="64" fill="url(#g)"/>' +
  '<circle cx="32" cy="26" r="12" fill="#fff" fill-opacity=".85"/>' +
  '<ellipse cx="32" cy="60" rx="22" ry="16" fill="#fff" fill-opacity=".85"/>' +
  '</svg>'
);

const editors = [
  { name: 'Ada Lovelace', initials: 'AL', src: portrait },
  { name: 'Grace Hopper', initials: 'GH' },
  { name: 'Alan Turing', initials: 'AT' },
];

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
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          { editors.map(editor => (
            <Avatar.Root
              key={editor.initials}
              size="1"
              className="ring-2 ring-card"
            >
              { editor.src && (
                <Avatar.Image src={editor.src} alt={editor.name} />
              ) }
              <Avatar.Fallback>{ editor.initials }</Avatar.Fallback>
            </Avatar.Root>
          )) }
        </div>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size={16} />
          Saving…
        </span>
      </div>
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

const lockups: Logo.LogoLockupProps[] = [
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

const Logos = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Logos</Card.Title>
      <Card.Description>
        Company wordmarks and product lockups.
      </Card.Description>
    </Card.Header>
    <Card.Content className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Logo.Wordmark size={28} />
        <Logo.Wordmark product="darwin" size={28} />
        <Logo.Wordmark product="darwin" cx size={28} />
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
        { lockups.map(props => (
          <Logo.Lockup
            key={props.product + (props.cx ? '-cx' : '')}
            size={24}
            { ...props }
          />
        )) }
      </div>
    </Card.Content>
  </Tile>
);

const folds: Logo.LogoProduct[] = ['poool', 'access', 'engage', 'junipero'];

const Folds = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Logo folds</Card.Title>
      <Card.Description>
        Product tiles, for covers and visuals.
      </Card.Description>
    </Card.Header>
    <Card.Content className="flex flex-col gap-4">
      { folds.map(product => (
        <div key={product} className="flex flex-col gap-2">
          <Logo.Fold product={product} />
          <span
            className={classNames(
              'font-mono text-overline text-muted-foreground',
              'uppercase',
            )}
          >
            { product }
          </span>
        </div>
      )) }
    </Card.Content>
  </Tile>
);

const posts: {
  product: Logo.LogoProduct;
  name: string;
  date: string;
  title: string;
  prism: string;
  rotation: string;
}[] = [{
  product: 'access',
  name: 'Poool Access',
  date: 'Webinar · 12 March',
  title: 'Turn your most loyal readers into subscribers',
  prism: 'top-[-76.4%] left-[28.3%] w-[93.3%]',
  rotation: 'rotate(35deg)',
}, {
  product: 'engage',
  name: 'Poool Engage',
  date: 'Webinar · 26 March',
  title: 'Newsletters your readers actually open',
  prism: 'top-[25.5%] left-[-25%] w-[80%]',
  rotation: 'rotate(160deg)',
}];

const SocialPosts = () => (
  <Tile>
    <Card.Header>
      <Card.Title>Social posts</Card.Title>
      <Card.Description>LinkedIn format (1200 × 627).</Card.Description>
    </Card.Header>
    <Card.Content className="flex flex-col gap-4">
      { posts.map(post => (
        <div
          key={post.product}
          role="img"
          aria-label={`${post.name} LinkedIn post`}
          className={classNames(
            'dark @container relative isolate aspect-[1200/627] w-full',
            'overflow-hidden rounded-xl bg-background',
          )}
        >
          <PrismBackground
            className={classNames(post.prism, 'aspect-square')}
            style={{
              opacity: 0.9,
              filter: 'blur(13.3cqw)',
              transform: post.rotation,
            }}
          />
          <LogoGrain frequency={0.8} radius={12} />
          <div
            className={classNames(
              'absolute inset-0 flex flex-col justify-between',
              'p-[5.33cqw]',
            )}
          >
            <span className="flex items-center gap-[1.67cqw]">
              <Logo.Mark
                product={post.product}
                style={{ width: '4.67cqw', height: '4.67cqw' }}
              />
              <span
                className={classNames(
                  'font-display text-[3cqw] leading-[4cqw]',
                  'tracking-[-0.02em] text-foreground',
                )}
              >
                { post.name }
              </span>
            </span>
            <div className="flex max-w-[53.3cqw] flex-col gap-[1.67cqw]">
              <span
                className={classNames(
                  'font-mono text-[2cqw] leading-[2.67cqw] font-medium',
                  'tracking-[0.08em] text-muted-foreground uppercase',
                )}
              >
                { post.date }
              </span>
              <span
                className={classNames(
                  'font-display text-[5cqw] leading-[5.67cqw] font-medium',
                  'tracking-[-0.025em] text-foreground',
                )}
              >
                { post.title }
              </span>
            </div>
          </div>
        </div>
      )) }
    </Card.Content>
  </Tile>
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
        random
        className="-top-72 -right-1/2 h-[720px] w-[min(1080px,100%)]"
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
        <SocialPosts />
        <Logos />
        <Folds />
      </div>
    </div>
  </div>
);
