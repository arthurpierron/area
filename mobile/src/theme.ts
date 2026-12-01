/** Design tokens shared by every screen. Numbers are density-independent pixels. */
export const theme = {
  colors: {
    background: '#FFFFFF',
    text: '#111111',
    mutedText: '#444444',
    primary: '#1D4ED8',
    onPrimary: '#FFFFFF',
    border: '#1D4ED8',
  },
  spacing: { small: 8, medium: 16, large: 24 },
  fontSizes: { body: 16, title: 28 },
  fontWeights: { title: 'bold' },
  radius: 8,
  borderWidth: 2,
  // Android and WCAG 2.5.8 recommend at least 48 dp for touch targets.
  minTouchTarget: 48,
} as const;
