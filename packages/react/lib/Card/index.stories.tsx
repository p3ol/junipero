import { useState } from 'react';

import Badge from '../Badge';
import Button from '../Button';
import PrismBackground from '../PrismBackground';
import * as Card from '.';

export default { title: 'react/Card' };

export const Basic = () => (
  <Card.Root className="w-[340px]">
    <Card.Header>
      <Card.Title>Stripe billing</Card.Title>
      <Card.Description>Last 30 days</Card.Description>
    </Card.Header>
    <Card.Content className="text-sm text-muted-foreground">
      Subscriptions created in Access are now charged through Stripe.
    </Card.Content>
    <Card.Footer>
      <Button variant="ghost" size="1">Manage</Button>
    </Card.Footer>
  </Card.Root>
);

export const Metric = () => (
  <Card.Root className="w-[340px]">
    <Card.Header>
      <Card.Title>Conversion rate</Card.Title>
      <Card.Description>Last 30 days</Card.Description>
    </Card.Header>
    <Card.Content className="flex items-center gap-3">
      <span className="font-display text-display font-medium">4.8%</span>
      <Badge variant="success">+0.6 pt</Badge>
    </Card.Content>
    <Card.Footer>
      <Button variant="ghost" size="1">View details</Button>
    </Card.Footer>
  </Card.Root>
);

export const ContentOnly = () => (
  <Card.Root className="w-[340px]">
    <Card.Content className="text-sm">This is a card</Card.Content>
  </Card.Root>
);

export const WithPrism = () => (
  <Card.Root className="relative isolate w-[560px] overflow-hidden">
    <PrismBackground className="top-1/2 -right-32 size-90 -translate-y-1/2" />
    <Card.Content className="flex max-w-72 flex-col gap-3 py-10">
      <span className="font-mono text-overline text-muted-foreground uppercase">
        30-minute demo
      </span>
      <span className="font-display text-title">
        Run your current journey through Poool MCP.
      </span>
    </Card.Content>
    <Card.Footer>
      <Button>Book a demo</Button>
    </Card.Footer>
  </Card.Root>
);

export const MetricWithPrism = () => (
  <div className="relative isolate w-[340px] p-6">
    <PrismBackground intensity="soft" className="-inset-[10%]" />
    <Card.Root>
      <Card.Header>
        <Card.Title>Conversion rate</Card.Title>
        <Card.Description>Last 30 days</Card.Description>
      </Card.Header>
      <Card.Content>
        <div className="flex items-center gap-2">
          <span className="font-display text-display">4.8%</span>
          <Badge variant="success">+0.6 pt</Badge>
        </div>
      </Card.Content>
    </Card.Root>
  </div>
);

export const RandomPrisms = () => {
  const [seeds, setSeeds] = useState(() => [1, 2, 3].map(() => Math.random()));

  return (
    <div className="flex flex-col items-start gap-6">
      <Button
        variant="outline"
        onClick={() => setSeeds(seeds.map(() => Math.random()))}
      >
        Shuffle
      </Button>
      <div className="grid grid-cols-3 gap-4">
        { ['Access', 'Engage', 'Flow'].map((product, i) => (
          <Card.Root
            key={product}
            className="relative isolate h-48 w-64 overflow-hidden"
          >
            <PrismBackground
              seed={seeds[i]}
              className="-right-16 -bottom-16 size-56"
            />
            <Card.Header>
              <Card.Title>{ product }</Card.Title>
              <Card.Description>Poool product</Card.Description>
            </Card.Header>
          </Card.Root>
        )) }
      </div>
    </div>
  );
};
