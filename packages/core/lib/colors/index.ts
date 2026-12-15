export const COLORS = {
  neutral: {
    0: '#ffffff',
    50: '#fafafa',
    100: '#f2f2f2',
    120: '#ededed',
    150: '#ebebeb',
    200: '#e3e3e3',
    300: '#c7c7c7',
    350: '#a1a1a1',
    400: '#8f8f8f',
    500: '#6e6e6e',
    600: '#5c5c5c',
    650: '#4d4d4d',
    700: '#3a3a3a',
    720: '#2b2b2b',
    750: '#333333',
    800: '#262626',
    850: '#1f1f1f',
    900: '#1a1a1a',
    925: '#161616',
    950: '#111111',
    1000: '#0a0a0a',
  },
  green: {
    50: '#e8f5ee',
    200: '#b9dfc9',
    400: '#5fc28f',
    700: '#1d7a4c',
    800: '#1d5a3c',
    950: '#0e2419',
  },
  amber: {
    50: '#fdf4e2',
    200: '#f1d9a6',
    400: '#f2b548',
    700: '#8a5a00',
    800: '#6b4c12',
    950: '#2a1f0a',
  },
  red: {
    50: '#fcecea',
    200: '#f2c1bc',
    400: '#ef6f66',
    700: '#c0352c',
    750: '#a82d25',
    800: '#7a2a24',
    950: '#2e1210',
  },
  blue: {
    50: '#e9f0fc',
    200: '#bcd0f2',
    400: '#6fa8ff',
    700: '#1f5fc4',
    800: '#24467d',
    950: '#0d1b33',
  },
  prism: {
    pink: '#ff1466',
    violet: '#8f1aff',
    blue: '#2a3dff',
    cyan: '#00b4e0',
    green: '#00d27a',
    orange: '#ff6a00',
  },
  tile: {
    dark: '#222222',
    light: '#e2e2e2',
  },
  alpha: {
    'black-70': '#000000b3',
    'black-40': '#0a0a0a66',
    'shadow-dark': '#000000cc',
    'shadow-light': '#1111111f',
  },
} as const;

const { neutral, green, amber, red, blue, alpha } = COLORS;

export const THEME_COLORS = {
  dark: {
    background: neutral[1000],
    foreground: neutral[120],
    card: neutral[950],
    'card-foreground': neutral[120],
    popover: neutral[925],
    'popover-foreground': neutral[120],
    primary: neutral[120],
    'primary-hover': neutral[0],
    'primary-foreground': neutral[1000],
    secondary: neutral[850],
    'secondary-hover': neutral[800],
    'secondary-foreground': neutral[120],
    muted: neutral[900],
    'muted-foreground': neutral[350],
    accent: neutral[800],
    'accent-foreground': neutral[120],
    border: neutral[800],
    input: neutral[500],
    ring: neutral[0],
    destructive: red[700],
    'destructive-hover': red[750],
    'destructive-foreground': neutral[0],
    danger: red[400],
    'danger-subtle': red[950],
    'danger-border': red[800],
    success: green[400],
    'success-subtle': green[950],
    'success-border': green[800],
    warning: amber[400],
    'warning-subtle': amber[950],
    'warning-border': amber[800],
    info: blue[400],
    'info-subtle': blue[950],
    'info-border': blue[800],
    overlay: alpha['black-70'],
    shadow: alpha['shadow-dark'],
  },
  light: {
    background: neutral[50],
    foreground: neutral[950],
    card: neutral[0],
    'card-foreground': neutral[950],
    popover: neutral[0],
    'popover-foreground': neutral[950],
    primary: neutral[950],
    'primary-hover': neutral[720],
    'primary-foreground': neutral[50],
    secondary: neutral[100],
    'secondary-hover': neutral[200],
    'secondary-foreground': neutral[950],
    muted: neutral[100],
    'muted-foreground': neutral[600],
    accent: neutral[150],
    'accent-foreground': neutral[950],
    border: neutral[200],
    input: neutral[300],
    ring: neutral[1000],
    destructive: red[700],
    'destructive-hover': red[750],
    'destructive-foreground': neutral[0],
    danger: red[700],
    'danger-subtle': red[50],
    'danger-border': red[200],
    success: green[700],
    'success-subtle': green[50],
    'success-border': green[200],
    warning: amber[700],
    'warning-subtle': amber[50],
    'warning-border': amber[200],
    info: blue[700],
    'info-subtle': blue[50],
    'info-border': blue[200],
    overlay: alpha['black-40'],
    shadow: alpha['shadow-light'],
  },
} as const;

export declare type ThemeName = keyof typeof THEME_COLORS;
export declare type ThemeColorName = keyof typeof THEME_COLORS['dark'];

export interface hsva {
  h?: number;
  s?: number;
  v?: number;
  a?: number;
}

export interface hsla {
  h?: number;
  s?: number;
  l?: number;
  a?: number;
}

export interface rgba {
  r?: number;
  g?: number;
  b?: number;
  a?: number;
}

export interface rgb {
  r?: number;
  g?: number;
  b?: number;
}

const COLOR_PARSERS = [{
  // eslint-disable-next-line @stylistic/max-len
  regex: /(?:rgb)a?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*%?,\s*(\d{1,3})\s*%?(?:,\s*(\d+(?:\.\d+)?)\s*)?\)/,
  parse: (r: string, g: string, b: string, a: string) => ({
    r: parseInt(r, 10) / 255,
    g: parseInt(g, 10) / 255,
    b: parseInt(b, 10) / 255,
    a: isNaN(parseFloat(a)) ? 1 : parseFloat(a),
  }),
}, {
  // eslint-disable-next-line @stylistic/max-len
  regex: /(?:hsl)a?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*(?:,\s*(\d+(?:\.\d+)?)\s*)?\)/,
  parse: (h: string, s: string, l: string, a: string) => ({
    h: parseInt(h, 10) / 360,
    s: parseInt(s, 10) / 100,
    l: parseInt(l, 10) / 100,
    a: isNaN(parseFloat(a)) ? 1 : parseFloat(a),
  }),
}, {
  regex: /#([a-fA-F0-9]{2})([a-fA-F0-9]{2})([a-fA-F0-9]{2})$/,
  parse: (r: string, g: string, b: string) => ({
    r: parseInt(r, 16) / 255,
    g: parseInt(g, 16) / 255,
    b: parseInt(b, 16) / 255,
    a: 1,
  }),
}, {
  regex: /#([a-fA-F0-9])([a-fA-F0-9])([a-fA-F0-9])$/,
  parse: (r: string, g: string, b: string) => ({
    r: parseInt(r + r, 16) / 255,
    g: parseInt(g + g, 16) / 255,
    b: parseInt(b + b, 16) / 255,
    a: 1,
  }),
}];

export const hsva2hsla = ({ h, s, v, a }: hsva): hsla => {
  if (v === 0) {
    // HSVA brightness goes from black (0) to transparent (1)
    // So if HSVA brightness is 0, HSLA should be full black, making saturation
    // useless
    return { h, s: 0, l: 0, a };
  } else if (s === 0 && v === 1) {
    // HSVA saturation goes from white (0) to transparent (1)
    // HSLA saturation goes from grey (0) to transparent (1)
    // So if HSVA saturation is 0 and brightness (b or v) is 1, HSLA saturation
    // should be transparent and lightness to 1 to render white anyway
    return { h, s: 1, l: 1, a };
  } else {
    const l = v * (2 - s) / 2;

    return {
      h,
      s: v * s / (1 - Math.abs(2 * l - 1)),
      l,
      a,
    };
  }
};

export const hsla2hsva = ({ h, s, l, a }: hsla): hsva => {
  s = Math.min(s, 1);
  l = Math.min(l, 1);
  a = Math.min(a, 1);

  if (l === 0) {
    // Opposite of hsva2hsla:
    // If HSLA lightness is 0, current color is black so HSVA saturation
    // and brightness should be 0
    return { h, s: 0, v: 0, a };
  } else {
    const v = l + s * (1 - Math.abs(2 * l - 1)) / 2;

    return {
      h,
      s: 2 * (v - l) / v,
      v,
      a,
    };
  }
};

// This one was taken from the interwebs but can't remember where
// If you are its author, please let me know :)
export const hsva2rgba = ({ h, s, v, a = 0 }: hsva = {}): rgba => {
  let r, g, b;

  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);

  switch (i % 6) {
    case 0:
      r = v; g = t; b = p;
      break;
    case 1:
      r = q; g = v; b = p;
      break;
    case 2:
      r = p; g = v; b = t;
      break;
    case 3:
      r = p; g = q; b = v;
      break;
    case 4:
      r = t; g = p; b = v;
      break;
    case 5:
      r = v; g = p; b = q;
      break;
    default:
      r = 0; g = 0; b = 0;
  }

  return { r, g, b, a };
};

export const rgba2hsva = ({ r, g, b, a = 0 }: rgba = {}): hsva => {
  r = Math.min(r, 1);
  g = Math.min(g, 1);
  b = Math.min(b, 1);
  a = Math.min(a, 1);

  let h;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const v = max || 0;
  const d = max - min;

  const s = max === 0 || isNaN(max) ? 0 : d / max || 0;

  if (max === min) {
    h = 0;
  } else {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
      default:
        h = 0;
    }

    h /= 6;
  }

  return { h, s, v, a };
};

export const rgba2hex = ({ r, g, b }: rgb): string =>
  '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).substr(1);

export const denormalizeHSLA = ({ h, s, l, a }: hsla): hsla => ({
  h: Math.round(h * 360),
  s: Math.round(s * 100),
  l: Math.round(l * 100),
  a,
});

export const denormalizeHSVA = ({ h, s, v, a }: hsva): hsva => ({
  h: Math.round(h * 360),
  s: Math.round(s * 100),
  v: Math.round(v * 100),
  a,
});

export const denormalizeRGBA = ({ r, g, b, a }: rgba): rgba => ({
  r: Math.round(r * 255),
  g: Math.round(g * 255),
  b: Math.round(b * 255),
  a,
});

export const parseColor = (color: string = '') => {
  color = color.toLowerCase();
  let hsva = null;

  for (const parser of COLOR_PARSERS) {
    const match = parser.regex.exec(color);
    const parsed = match && parser.parse(
      ...match.slice(1) as [string, string, string, string]
    );

    if (parsed) {
      /* istanbul ignore else: ignored unrecognized format */
      if (typeof (parsed as rgba).r !== 'undefined') {
        hsva = rgba2hsva(parsed);
      } else if ((parsed as hsla).l) {
        hsva = hsla2hsva(parsed);
      }

      return hsva;
    }
  }

  return hsva;
};

export const stringifyColor = (
  color: hsla | hsva | rgba,
  format: string = 'auto'
) => {
  if (format === 'auto') {
    format = color.a < 1 ? 'rgba' : 'hex';
  }

  switch (format) {
    case 'hsl':
    case 'hsla': {
      const hsla = denormalizeHSLA(hsva2hsla(color));

      return `hsl${color.a < 1 ? 'a' : ''}(` +
        `${hsla.h}, ` +
        `${hsla.s}%, ` +
        `${hsla.l}%` +
        (color.a < 1 ? `, ${parseFloat(hsla.a.toFixed(2))}` : '') +
        ')';
    }
    case 'rgb':
    case 'rgba': {
      const rgba = denormalizeRGBA(hsva2rgba(color));

      return `rgb${color.a < 1 ? 'a' : ''}(` +
        `${rgba.r}, ` +
        `${rgba.g}, ` +
        `${rgba.b}` +
        (color.a < 1 ? `, ${parseFloat(rgba.a.toFixed(2))}` : '') +
        ')';
    }
    default:
      return rgba2hex(denormalizeRGBA(hsva2rgba(color)));
  }
};
