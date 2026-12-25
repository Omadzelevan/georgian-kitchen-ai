import type { Config } from 'tailwindcss';
import tokens from './design-tokens.json';

/**
 * Design tokens for Georgian Kitchen AI.
 * Values live in design-tokens.json and are consumed here, so the design
 * system has a single source of truth shared with docs/design-system.md.
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: tokens.colors,
      fontFamily: tokens.fontFamily,
      letterSpacing: tokens.letterSpacing,
      maxWidth: tokens.maxWidth,
      borderRadius: tokens.borderRadius,
      boxShadow: tokens.boxShadow,
      transitionTimingFunction: tokens.transitionTimingFunction,
      keyframes: tokens.keyframes,
      animation: tokens.animation,
    },
  },
  plugins: [],
};

export default config;
