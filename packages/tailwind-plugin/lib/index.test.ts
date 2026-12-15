// @vitest-environment node

import fs from 'node:fs';
import path from 'node:path';

import tailwindcss from '@tailwindcss/postcss';
import postcss from 'postcss';

import { OPEN_TRIGGERS, PARTS } from './index';

const currentPath = path.resolve('./packages/tailwind-plugin');

describe('@junipero/tailwind-plugin', () => {
  it('should generate the correct CSS', async () => {
    const css = await postcss([
      tailwindcss({
        base: path.resolve(currentPath, './tests'),
      }),
    ]).process(`
      @layer theme, utilities;

      @import "tailwindcss/theme.css" layer(theme);
      @import "tailwindcss/utilities.css" layer(utilities);

      @plugin '@junipero/tailwind-plugin';
    `, {
      from: path.resolve(currentPath, './lib'),
    }).then(result => result.css);

    expect(css).toMatchSnapshot();
  });

  it('should only target slots that exist in @junipero/react', () => {
    const reactLib = path.resolve(currentPath, '../react/lib');
    const sources = fs
      .readdirSync(reactLib, { recursive: true, encoding: 'utf8' })
      .filter(file => /\.tsx?$/.test(file) && !/\.(test|stories)\./.test(file))
      .map(file => fs.readFileSync(path.resolve(reactLib, file), 'utf8'))
      .join('\n');
    const slots = new Set([
      ...Object.values(PARTS).flat(),
      ...Object.values(OPEN_TRIGGERS)
        .flatMap(selector => Array
          .from(selector.matchAll(/data-slot=([\w-]+)/g))
          .map(([, slot]) => slot)),
    ]);

    slots.forEach(slot => {
      expect(sources, slot).toContain(`data-slot="${slot}"`);
    });
  });
});
