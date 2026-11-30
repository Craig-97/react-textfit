import type { StorybookConfig } from '@storybook/react-vite';

// The demo site deployed to GitHub Pages by .github/workflows/deploy-docs.yml. None of this is
// published to npm: the package only ships dist, which tsup builds from src/index.ts alone.
const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
};

export default config;
