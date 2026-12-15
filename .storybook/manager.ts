import { addons } from 'storybook/manager-api';

addons.setConfig({
  sidebar: {
    collapsedRoots: ['react', 'react-d3-plugin', 'theme', 'transitions'],
  },
});
