import { render, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';

import Button from './';

describe('<Button />', () => {
  it('should render', () => {
    const { container, unmount } = render(<Button>Click me</Button>);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should fire onClick event', () => {
    const onClick = vi.fn();
    const { container, unmount } = render(
      <Button onClick={onClick}>Click me</Button>
    );
    fireEvent.click(container.querySelector('button'));
    expect(onClick).toHaveBeenCalled();
    unmount();
  });

  it('should not fire onClick event when button is disabled', () => {
    const onClick = vi.fn();
    const { container, unmount } = render(
      <Button asChild disabled onClick={onClick}>
        <a href="#">Click me</a>
      </Button>
    );
    fireEvent.click(container.querySelector('a'));
    expect(onClick).not.toHaveBeenCalled();
    expect(container.querySelector('a').getAttribute('aria-disabled'))
      .toBe('true');
    unmount();
  });

  it('should render with custom role', () => {
    const { container, unmount } = render(
      <Button role="link">Click me</Button>
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render its child when using asChild', () => {
    const { container, unmount } = render(
      <Button asChild variant="outline"><a href="/foo">Go</a></Button>
    );
    const link = container.querySelector('a');
    expect(link.getAttribute('href')).toBe('/foo');
    expect(link.getAttribute('data-variant')).toBe('outline');
    expect(container.querySelector('button')).toBeNull();
    unmount();
  });

  it('should show a spinner and ignore clicks while loading', () => {
    const onClick = vi.fn();
    const { container, getByRole, unmount } = render(
      <Button loading onClick={onClick}>Save</Button>
    );
    expect(getByRole('status')).toBeTruthy();
    fireEvent.click(container.querySelector('button'));
    expect(onClick).not.toHaveBeenCalled();
    unmount();
  });

  it('should apply variant and size', () => {
    const { container, unmount } = render(
      <Button variant="destructive" size="3">Delete</Button>
    );
    const button = container.querySelector('button');
    expect(button.getAttribute('data-variant')).toBe('destructive');
    expect(button.className).toContain('control-3');
    expect(button.className).toContain('bg-destructive');
    unmount();
  });

  it('should support the four control sizes and inherit by default', () => {
    const { container, unmount } = render(
      <>
        <Button>Inherit</Button>
        <Button size="1">One</Button>
        <Button size="4">Four</Button>
      </>
    );
    const [inherit, one, four] = Array.from(container.querySelectorAll('button'));
    expect(inherit.className).not.toMatch(/control-\d/);
    expect(one.className).toContain('control-1');
    expect(four.className).toContain('control-4');
    unmount();
  });
});
