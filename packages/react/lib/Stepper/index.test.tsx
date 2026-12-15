import { render } from '@testing-library/react';

import * as Stepper from '.';

describe('<Stepper />', () => {
  const steps = [
    { title: 'Step 1', content: 'Description 1' },
    { title: 'Step 2', content: 'Description 2' },
    { title: 'Step 3', content: 'Description 3' },
  ];

  const stepsWithIcons = [
    {
      title: 'Step 1',
      content: 'Description 1',
      icon: <i className="custom-icon">add_user</i>,
    },
    {
      title: 'Step 2',
      content: 'Description 2',
      icon: <i className="custom-icon">user_edit</i>,
    },
    {
      title: 'Step 3',
      content: 'Description 3',
      icon: <i className="custom-icon">user_valid</i>,
    },
  ];

  it('should render steps prop with each status', () => {
    const { container, getAllByRole, unmount } = render(
      <Stepper.Root steps={steps} active={1} />
    );
    const items = getAllByRole('listitem');
    expect(items.map(i => i.dataset.state))
      .toEqual(['done', 'current', 'upcoming']);
    expect(items[1].getAttribute('aria-current')).toBe('step');
    expect(items[0].querySelector('[data-slot="icon"]')).toBeTruthy();
    expect(items[1].textContent).toContain('2');
    expect(items[2].textContent).toContain('3');
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render step children with each status', () => {
    const { getAllByRole, getByText, unmount } = render(
      <Stepper.Root active={1}>
        <Stepper.Step title="Step 1">Description 1</Stepper.Step>
        <Stepper.Step title="Step 2">Description 2</Stepper.Step>
        <Stepper.Step title="Step 3">Description 3</Stepper.Step>
      </Stepper.Root>
    );
    expect(getAllByRole('listitem').map(i => i.dataset.state))
      .toEqual(['done', 'current', 'upcoming']);
    expect(getByText('Description 2')).toBeTruthy();
    unmount();
  });

  it('should color connectors after done steps', () => {
    const { container, unmount } = render(
      <Stepper.Root steps={steps} active={1} />
    );
    const connectors = container
      .querySelectorAll('[data-slot="stepper-connector"] > div');
    expect(connectors.length).toBe(2);
    expect(connectors[0].className).toContain('bg-primary');
    expect(connectors[1].className).toContain('bg-border');
    unmount();
  });

  it('should display a different icon per step', () => {
    const { container, getAllByText, unmount } = render(
      <Stepper.Root
        steps={stepsWithIcons}
        active={2}
        icon={<i className="default-icon">check_circle</i>}
      />
    );
    expect(getAllByText('add_user').length).toBe(1);
    expect(getAllByText('user_edit').length).toBe(1);
    expect(container.querySelector('.default-icon')).toBeNull();
    unmount();
  });

  it('should use the default icon for done steps', () => {
    const { getAllByText, unmount } = render(
      <Stepper.Root
        steps={steps}
        active={3}
        icon={<i>check_circle</i>}
      />
    );
    expect(getAllByText('check_circle').length).toBe(3);
    unmount();
  });

  it('should allow to force a step status', () => {
    const { getByRole, unmount } = render(
      <Stepper.Root>
        <Stepper.Step title="Step 1" status="done" />
      </Stepper.Root>
    );
    expect(getByRole('listitem').dataset.state).toBe('done');
    unmount();
  });
});
