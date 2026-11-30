import type { Preview } from '@storybook/react-vite';

const preview: Preview = {
  parameters: {
    options: {
      storySort: { order: ['Introduction', 'TextFit'] },
    },
    // The stories draw white outlines and text, so they start on the dark background.
    backgrounds: {
      options: {
        dark: { name: 'dark', value: '#333333' },
        light: { name: 'light', value: '#ffffff' },
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: 'dark' },
  },
  tags: ['autodocs'],
};

export default preview;
