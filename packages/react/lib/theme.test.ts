import fs from 'node:fs';
import path from 'node:path';

import { COLORS, THEME_COLORS } from '@junipero/core';

const css = fs.readFileSync(path.resolve(__dirname, './theme.css'), 'utf8');

const getBlock = (selector: string) => {
  const start = css.indexOf(selector);

  return css.slice(start, css.indexOf('}', start));
};

const getVariables = (block: string) => Object.fromEntries(
  Array.from(block.matchAll(/(--color-[\w-]+):\s*([^;]+);/g))
    .map(([, name, value]) => [name, value.trim()])
);

const theme = getVariables(css.slice(
  css.indexOf('@theme {'),
  css.indexOf('@layer base'),
));
const light = getVariables(getBlock('.light, [data-theme=light] {'));
const dark = getVariables(getBlock('.dark, [data-theme=dark] {'));

describe('theme.css', () => {
  it('should define the dark theme colors from core by default', () => {
    Object.entries(THEME_COLORS.dark).forEach(([name, value]) => {
      expect(theme[`--color-${name}`], name).toBe(value);
      expect(dark[`--color-${name}`], name).toBe(value);
    });
  });

  it('should define the light theme colors from core', () => {
    Object.entries(THEME_COLORS.light).forEach(([name, value]) => {
      expect(light[`--color-${name}`], name).toBe(value);
    });
  });

  it('should define every primitive color from core', () => {
    Object.entries(COLORS).forEach(([group, shades]) => {
      Object.entries(shades).forEach(([shade, value]) => {
        expect(theme[`--color-${group}-${shade}`], `${group}-${shade}`)
          .toBe(value);
      });
    });
  });
});
