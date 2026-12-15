import { createRequire } from 'node:module';
import path from 'node:path';

import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig } from 'vite';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(new URL(import.meta.url).pathname);

function getAbsolutePath (value: string): any {
  return path.dirname(require.resolve(path.join(value, 'package.json')));
}

const config: StorybookConfig = {
  stories: [
    './Home.stories.tsx',
    '../packages/*/lib/**/*.stories.{js,tsx}',
  ],
  storySorts: [
    { order: ['Home', 'react', 'react-d3-plugin'] },
  ],
  addons: [
    getAbsolutePath('@storybook/addon-themes'),
  ],
  framework: getAbsolutePath('@storybook/react-vite'),
  viteFinal: async config => {
    return mergeConfig(config, {
      resolve: {
        alias: {
          '@junipero/react': path.resolve(__dirname, '../packages/react'),
          '@junipero/core': path.resolve(__dirname, '../packages/core'),
          '@junipero/transitions': path
            .resolve(__dirname, '../packages/transitions'),
          '@junipero/hooks': path.resolve(__dirname, '../packages/hooks'),
        },
      },
    });
  },
};

export default config;
