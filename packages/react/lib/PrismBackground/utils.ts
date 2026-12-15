export declare interface PrismBackgroundStyle {
  background: string;
  transform?: string;
}

const hash = (seed: string | number) => {
  const text = String(seed);
  let h = 2166136261;

  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }

  return h >>> 0;
};

const createRandom = (seed: string | number) => {
  let state = hash(seed);

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const getPrismBackground = (
  seed?: string | number,
): PrismBackgroundStyle => {
  const stops = [
    ['var(--color-prism-pink)', 0],
    ['var(--color-prism-violet)', 22],
    ['var(--color-prism-blue)', 45],
    ['var(--color-prism-cyan)', 62],
    ['var(--color-prism-green)', 78],
    ['var(--color-prism-orange)', 90],
    ['var(--color-prism-pink)', 100],
  ] as const;

  if (seed === undefined || seed === null) {
    return {
      background: 'conic-gradient(from 210deg at 50% 50%, ' + stops
        .map(([color, at]) => `${color} ${at}%`)
        .join(', ') + ')',
    };
  }

  const random = createRandom(seed);
  const between = (min: number, max: number) => min + random() * (max - min);
  const angle = Math.round(between(0, 360));
  const x = Math.round(between(35, 65));
  const y = Math.round(between(35, 65));
  const jittered = stops.map(([color, at], i) => [
    color,
    i === 0 || i === stops.length - 1
      ? at
      : Math.round(at + between(-6, 6)),
  ] as const);

  return {
    background: `conic-gradient(from ${angle}deg at ${x}% ${y}%, ` +
      jittered
        .map(([color, at]) => `${color} ${at}%`)
        .join(', ') + ')',
    transform: `rotate(${Math.round(between(0, 180))}deg) ` +
      `scale(${between(0.85, 1.15).toFixed(2)}, ` +
      `${between(0.85, 1.15).toFixed(2)})`,
  };
};
