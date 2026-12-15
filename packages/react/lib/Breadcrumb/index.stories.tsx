import { useState } from 'react';

import Button from '../Button';
import * as Breadcrumb from '.';

export default { title: 'react/Breadcrumb' };

export const Basic = () => (
  <Breadcrumb.Root>
    <Breadcrumb.Item href="#">Poool</Breadcrumb.Item>
    <Breadcrumb.Item href="#">Access</Breadcrumb.Item>
    <Breadcrumb.Item href="#">Paywalls</Breadcrumb.Item>
    <Breadcrumb.Item>Premium annual</Breadcrumb.Item>
  </Breadcrumb.Root>
);

export const Collapsed = () => (
  <Breadcrumb.Root maxItems={2}>
    <Breadcrumb.Item href="#">Poool</Breadcrumb.Item>
    <Breadcrumb.Item href="#">Access</Breadcrumb.Item>
    <Breadcrumb.Item href="#">Paywalls</Breadcrumb.Item>
    <Breadcrumb.Item>Premium annual</Breadcrumb.Item>
  </Breadcrumb.Root>
);

export const WithRouterLinks = () => (
  <Breadcrumb.Root>
    <Breadcrumb.Item asChild>
      <a href="#">Poool</a>
    </Breadcrumb.Item>
    <Breadcrumb.Item asChild>
      <a href="#">Access</a>
    </Breadcrumb.Item>
    <Breadcrumb.Item>Paywalls</Breadcrumb.Item>
  </Breadcrumb.Root>
);

export const CustomSeparator = () => (
  <Breadcrumb.Root
    separator={<Breadcrumb.Separator>/</Breadcrumb.Separator>}
  >
    <Breadcrumb.Item href="#">Poool</Breadcrumb.Item>
    <Breadcrumb.Item href="#">Access</Breadcrumb.Item>
    <Breadcrumb.Item>Paywalls</Breadcrumb.Item>
  </Breadcrumb.Root>
);

export const WithConditionalItems = () => {
  const [enabled, setEnabled] = useState(false);

  return (
    <div className="flex flex-col items-start gap-4">
      <Button
        variant="outline"
        size="1"
        onClick={() => setEnabled(v => !v)}
      >
        Toggle
      </Button>
      <Breadcrumb.Root maxItems={3}>
        <Breadcrumb.Item href="#">One</Breadcrumb.Item>
        <Breadcrumb.Item href="#">Two</Breadcrumb.Item>
        { enabled && (
          <>
            <Breadcrumb.Item href="#">Three</Breadcrumb.Item>
            <Breadcrumb.Item>Four</Breadcrumb.Item>
          </>
        ) }
      </Breadcrumb.Root>
    </div>
  );
};

export const WithItemsProp = () => (
  <Breadcrumb.Root items={['One', 'Two', 'Three']} />
);

export const WithItemsPropCollapsed = () => (
  <Breadcrumb.Root items={['One', 'Two', 'Three']} maxItems={2} />
);
