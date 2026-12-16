import { createRef } from 'react';
import { render } from '@testing-library/react';

import type { LogoProduct } from './products';
import {
  AccessLogo,
  ConnectLogo,
  DarwinLogo,
  EngageLogo,
  FlowLogo,
  Fold,
  JuniperoLogo,
  KonquerorLogo,
  Lockup,
  Mark,
  PagesLogo,
  PooolCompactCutoutLogo,
  PooolCompactLogo,
  PooolCutoutIconLogo,
  PooolCutoutLogo,
  PooolIconLogo,
  PooolLogo,
  SplitLogo,
  SubscribeLogo,
  Wordmark,
} from './index';

describe('Logos', () => {
  it('should render', () => {
    const { container, unmount } = render(
      <>
        <PooolLogo />
        <PooolIconLogo />
        <PooolCutoutLogo />
        <PooolCutoutIconLogo />
        <PooolCompactLogo />
        <PooolCompactCutoutLogo />
        <AccessLogo />
        <SubscribeLogo />
        <ConnectLogo />
        <EngageLogo />
        <FlowLogo />
        <SplitLogo />
        <PagesLogo />
        <JuniperoLogo />
        <KonquerorLogo />
        <DarwinLogo />
      </>
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should map legacy exports to the new marks and lockups', () => {
    const { container, unmount } = render(
      <>
        <PooolLogo />
        <PooolIconLogo />
        <PooolCutoutIconLogo />
        <PooolCompactCutoutLogo />
        <JuniperoLogo />
      </>
    );
    expect(
      Array.from(container.children).map(el => el.getAttribute('data-slot'))
    ).toEqual([
      'logo-lockup',
      'logo-mark',
      'logo-mark',
      'logo-lockup',
      'logo-lockup',
    ]);
    unmount();
  });

  it('should render Connect and Subscribe as their original svg', () => {
    const { container, unmount } = render(
      <>
        <ConnectLogo className="connect" />
        <SubscribeLogo width={350} />
      </>
    );
    const [connect, subscribe] = Array.from(container.children);
    expect(connect.tagName).toBe('svg');
    expect(connect.getAttribute('viewBox')).toBe('0 0 157 30');
    expect(connect.getAttribute('class')).toBe('connect');
    expect(connect.querySelectorAll('path').length).toBe(10);
    expect(subscribe.tagName).toBe('svg');
    expect(subscribe.getAttribute('viewBox')).toBe('0 0 175 30');
    expect(subscribe.getAttribute('width')).toBe('350');
    expect(subscribe.querySelectorAll('path').length).toBe(12);
    unmount();
  });
});

describe('<Logo.Mark />', () => {
  const products: [LogoProduct, string][] = [
    ['poool', 'Poool'],
    ['access', 'Access'],
    ['engage', 'Engage'],
    ['flow', 'Flow'],
    ['split', 'Split'],
    ['pages', 'Pages'],
    ['junipero', 'Junipero'],
    ['konqueror', 'Konqueror'],
    ['darwin', 'Darwin'],
  ];

  it.each(products)('should render the %s tile', (product, name) => {
    const { getByRole, unmount } = render(<Mark product={product} />);
    const mark = getByRole('img', { name });
    expect(mark.getAttribute('data-product')).toBe(product);
    expect(mark.style.background).toContain('radial-gradient');
    expect(mark.querySelector('feTurbulence')).toBeTruthy();
    unmount();
  });

  it('should render a poool tile of 64px by default', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container, unmount } = render(<Mark ref={ref} />);
    const mark = container.firstChild as HTMLSpanElement;
    expect(ref.current).toBe(mark);
    expect(mark.getAttribute('aria-label')).toBe('Poool');
    expect(mark.style.width).toBe('64px');
    expect(mark.style.height).toBe('64px');
    expect(mark.className).toContain('rounded-[22%]');
    expect(mark.querySelector('feTurbulence')?.getAttribute('baseFrequency'))
      .toBe('0.8');
    unmount();
  });

  it('should scale size and grain frequency', () => {
    const { container, unmount } = render(<Mark size={16} />);
    const mark = container.firstChild as HTMLSpanElement;
    expect(mark.style.width).toBe('16px');
    expect(mark.style.height).toBe('16px');
    expect(mark.querySelector('feTurbulence')?.getAttribute('baseFrequency'))
      .toBe('3.2');
    unmount();
  });

  it('should keep a fine grain on large marks', () => {
    const { container, unmount } = render(<Mark size={512} />);
    expect(container.querySelector('feTurbulence')
      .getAttribute('baseFrequency')).toBe('0.8');
    unmount();
  });

  it('should use a unique grain filter id per mark', () => {
    const { container, unmount } = render(
      <>
        <Mark />
        <Mark />
      </>
    );
    const [first, second] = Array.from(container.querySelectorAll('filter'));
    expect(first.id).not.toBe(second.id);
    expect(container.querySelectorAll('rect')[1].getAttribute('filter'))
      .toBe(`url(#${second.id})`);
    unmount();
  });

  it('should hide the grain layer from assistive technologies', () => {
    const { container, unmount } = render(<Mark />);
    const grain = container.querySelector('[data-slot="logo-grain"]');
    expect(grain?.getAttribute('aria-hidden')).toBe('true');
    expect(grain?.getAttribute('class')).toContain('pointer-events-none');
    unmount();
  });

  it('should allow to override styles', () => {
    const { container, unmount } = render(
      <Mark className="custom" style={{ marginLeft: 4 }} />
    );
    const mark = container.firstChild as HTMLSpanElement;
    expect(mark.className).toContain('custom');
    expect(mark.style.marginLeft).toBe('4px');
    expect(mark.style.width).toBe('64px');
    unmount();
  });
});

describe('<Logo.Lockup />', () => {
  it('should render a mark and the product name', () => {
    const ref = createRef<HTMLSpanElement>();
    const { getByRole, container, unmount } = render(
      <Lockup ref={ref} product="access" />
    );
    const lockup = getByRole('img', { name: 'Access' });
    expect(ref.current).toBe(lockup);
    expect(lockup.textContent).toBe('Access');
    expect(lockup.className).toContain('text-foreground');
    expect(lockup.className).toContain('font-display');
    const mark = container.querySelector('[data-slot="logo-mark"]');
    expect(mark?.getAttribute('aria-hidden')).toBe('true');
    expect(mark?.getAttribute('data-product')).toBe('access');
    unmount();
  });

  it('should size the mark, gap and text from the size prop', () => {
    const { container, unmount } = render(<Lockup size={40} />);
    const lockup = container.firstChild as HTMLSpanElement;
    const mark = container.querySelector<HTMLElement>(
      '[data-slot="logo-mark"]'
    );
    expect(mark?.style.width).toBe('40px');
    expect(lockup.style.gap).toBe('12px');
    expect(lockup.style.fontSize).toBe('30px');
    unmount();
  });

  it('should use medium weight for poool and darwin only', () => {
    const { container, unmount } = render(
      <>
        <Lockup product="poool" />
        <Lockup product="darwin" />
        <Lockup product="engage" />
        <Lockup product="konqueror" />
      </>
    );
    expect(
      Array.from(
        container.querySelectorAll('[data-slot="logo-lockup-name"]')
      ).map(el => el.className)
    ).toEqual([
      'j-logo-lockup-name font-medium',
      'j-logo-lockup-name font-medium',
      'j-logo-lockup-name font-normal',
      'j-logo-lockup-name font-normal',
    ]);
    unmount();
  });

  it('should render Darwin CX with a regular CX', () => {
    const { getByRole, getByText, unmount } = render(
      <Lockup product="darwin" cx />
    );
    const lockup = getByRole('img', { name: 'Darwin CX' });
    expect(lockup.textContent).toBe('Darwin CX');
    expect(getByText('CX').className).toBe('font-normal');
    expect(getByText('CX').parentElement?.className)
      .toBe('j-logo-lockup-name font-medium');
    unmount();
  });
});

describe('<Logo.Wordmark />', () => {
  it('should render the poool wordmark by default', () => {
    const { getByRole, unmount } = render(<Wordmark />);
    const wordmark = getByRole('img', { name: 'Poool' });
    expect(wordmark.textContent).toBe('Poool');
    expect(wordmark.style.fontSize).toBe('48px');
    expect(wordmark.className).toContain('font-medium');
    expect(wordmark.querySelector('[data-slot="logo-mark"]')).toBeNull();
    unmount();
  });

  it('should render darwin and darwin cx', () => {
    const { getByRole, getByText, unmount } = render(
      <>
        <Wordmark product="darwin" size={24} />
        <Wordmark product="darwin" cx />
      </>
    );
    expect(getByRole('img', { name: 'Darwin' }).style.fontSize).toBe('24px');
    expect(getByRole('img', { name: 'Darwin CX' }).textContent)
      .toBe('Darwin CX');
    expect(getByText('CX').className).toBe('font-normal');
    unmount();
  });
});

describe('<Logo.Fold />', () => {
  it('should render a 16:9 poool fold image by default', () => {
    const ref = createRef<HTMLDivElement>();
    const { getByRole, unmount } = render(<Fold ref={ref} />);
    const fold = getByRole('img', { name: 'Poool' });
    expect(ref.current).toBe(fold);
    expect(fold.dataset.product).toBe('poool');
    expect(fold.style.aspectRatio).toMatch(/^1\.777/);
    expect(fold.className).toContain('rounded-2xl');
    expect(fold.querySelector('[data-slot=logo-grain] rect')
      .getAttribute('rx')).toBe('16');
    unmount();
  });

  it('should use the product gradients and a custom ratio', () => {
    const { getByRole, unmount } = render(
      <Fold product="access" ratio={1} />
    );
    const fold = getByRole('img', { name: 'Access' });
    expect(fold.style.aspectRatio).toMatch(/^1( \/ 1)?$/);
    expect(fold.style.background).toContain('conic-gradient');
    unmount();
  });

  it('should become a container with light text when given content', () => {
    const { container, getByText, queryByRole, unmount } = render(
      <Fold product="engage"><span>Cover</span></Fold>
    );
    const fold = container.firstElementChild as HTMLElement;
    expect(queryByRole('img')).toBeNull();
    expect(fold.contains(getByText('Cover'))).toBe(true);
    expect(fold.className).toContain('text-tile-light');
    expect(fold.querySelector('[data-slot=logo-grain]').getAttribute('class'))
      .toContain('-z-10');
    unmount();
  });
});
