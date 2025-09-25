import { createSystem, defaultConfig } from '@chakra-ui/react';

export const theme = createSystem(defaultConfig, {
  theme: {
    tokens: {
      // Optionally set fonts for the site theme. Uncomment and set values as needed.
      // fonts: {
      //   heading: {
      //     value: 'Inter, system-ui, sans-serif',
      //   },
      //   body: {
      //     value: 'Inter, system-ui, sans-serif',
      //   },
      // },
      colors: {
        text: { value: 'black' },
        fg: { value: 'black' },
      },
    },
  },
});
