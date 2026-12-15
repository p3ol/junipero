import { render } from '@testing-library/react';
import { vi } from 'vitest';

import PrismBackground, { getPrismBackground } from '.';

const order = ['pink', 'violet', 'blue', 'cyan', 'green', 'orange', 'pink'];

const getStops = (background: string) => Array
  .from(background.matchAll(/var\(--color-prism-(\w+)\) (\d+)%/g))
  .map(([, color, at]) => [color, Number(at)] as const);

describe('<PrismBackground />', () => {
  it('should render a hidden strong halo by default', () => {
    const { container, unmount } = render(<PrismBackground />);
    const halo = container.firstElementChild as HTMLElement;
    expect(container).toMatchSnapshot();
    expect(halo.getAttribute('aria-hidden')).toBe('true');
    expect(halo.dataset.intensity).toBe('strong');
    expect(halo.style.opacity).toBe('0.7');
    expect(halo.style.filter).toBe('blur(80px)');
    expect(halo.className).toContain('-z-10');
    unmount();
  });

  it('should render a soft halo with a custom blur', () => {
    const { container, unmount } = render(
      <PrismBackground intensity="soft" blur={40} />
    );
    const halo = container.firstElementChild as HTMLElement;
    expect(halo.style.opacity).toBe('0.35');
    expect(halo.style.filter).toBe('blur(40px)');
    unmount();
  });

  it('should pick a random seed after mount', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.42);
    const { container, unmount } = render(<PrismBackground random />);
    const halo = container.firstElementChild as HTMLElement;
    expect(halo.style.background)
      .toContain(getPrismBackground(0.42).background.slice(0, 30));
    expect(halo.style.transform).toBe(getPrismBackground(0.42).transform);
    vi.restoreAllMocks();
    unmount();
  });
});

describe('getPrismBackground(seed)', () => {
  it('should return the brand gradient without seed', () => {
    const { background, transform } = getPrismBackground();
    expect(background).toMatch(/^conic-gradient\(from 210deg at 50% 50%/);
    expect(getStops(background)).toEqual([
      ['pink', 0], ['violet', 22], ['blue', 45], ['cyan', 62],
      ['green', 78], ['orange', 90], ['pink', 100],
    ]);
    expect(transform).toBeUndefined();
  });

  it('should be deterministic for a given seed', () => {
    expect(getPrismBackground('card-1')).toEqual(getPrismBackground('card-1'));
    expect(getPrismBackground(7)).toEqual(getPrismBackground('7'));
    expect(getPrismBackground('card-1'))
      .not.toEqual(getPrismBackground('card-2'));
  });

  it('should keep the color order and increasing stops', () => {
    Array.from({ length: 50 }).forEach((_, i) => {
      const stops = getStops(getPrismBackground(i).background);
      expect(stops.map(([color]) => color)).toEqual(order);
      stops.slice(1).forEach(([, at], j) => {
        expect(at).toBeGreaterThan(stops[j][1]);
      });
    });
  });
});
