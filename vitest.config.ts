import { defineConfig } from 'vitest/config';

// Components run in jsdom through react-native-web.
export default defineConfig({
  resolve: { alias: { 'react-native': 'react-native-web' } },
  test: { environment: 'jsdom', globals: true },
});
