import { createRef } from 'react';
import { act, render } from '@testing-library/react';
import { vi } from 'vitest';

import * as Avatar from '.';

describe('<Avatar />', () => {
  let images: FakeImage[];

  class FakeImage extends EventTarget {
    complete = false;
    naturalWidth = 0;
    src = '';
    referrerPolicy = '';
    crossOrigin: string | null = null;

    constructor () {
      super();
      images.push(this);
    }

    finish (loaded: boolean) {
      this.complete = true;
      this.naturalWidth = loaded ? 32 : 0;
      this.dispatchEvent(new Event(loaded ? 'load' : 'error'));
    }
  }

  beforeEach(() => {
    images = [];
    vi.stubGlobal('Image', FakeImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('should render the fallback while the image loads', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container, getByText, unmount } = render(
      <Avatar.Root ref={ref}>
        <Avatar.Image src="/ada.png" alt="Ada Lovelace" />
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
    );

    expect(container).toMatchSnapshot();
    expect(ref.current).toBe(container.firstChild);
    expect(ref.current.getAttribute('data-slot')).toBe('avatar');
    expect(getByText('AL').getAttribute('data-slot')).toBe('avatar-fallback');
    expect(container.querySelector('img')).toBeNull();
    unmount();
  });

  it('should show the image once it has loaded', () => {
    const { container, queryByText, unmount } = render(
      <Avatar.Root>
        <Avatar.Image src="/ada.png" alt="Ada Lovelace" />
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
    );

    act(() => images[0].finish(true));

    const img = container.querySelector('img');
    expect(img.getAttribute('src')).toBe('/ada.png');
    expect(img.getAttribute('alt')).toBe('Ada Lovelace');
    expect(img.getAttribute('data-slot')).toBe('avatar-image');
    expect(queryByText('AL')).toBeNull();
    unmount();
  });

  it('should keep the fallback when the image fails to load', () => {
    const { container, getByText, unmount } = render(
      <Avatar.Root>
        <Avatar.Image src="/missing.png" alt="" />
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
    );

    act(() => images[0].finish(false));

    expect(container.querySelector('img')).toBeNull();
    expect(getByText('AL')).toBeTruthy();
    unmount();
  });

  it('should wait before showing the fallback when delayMs is set', () => {
    vi.useFakeTimers();
    const { queryByText, unmount } = render(
      <Avatar.Root>
        <Avatar.Image src="/ada.png" alt="" />
        <Avatar.Fallback delayMs={600}>AL</Avatar.Fallback>
      </Avatar.Root>
    );

    expect(queryByText('AL')).toBeNull();
    act(() => vi.advanceTimersByTime(600));
    expect(queryByText('AL')).toBeTruthy();
    unmount();
  });

  it('should apply the control size', () => {
    const { container, unmount } = render(
      <Avatar.Root size="4">
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
    );

    expect((container.firstChild as HTMLElement).className)
      .toContain('control-4');
    unmount();
  });
});
