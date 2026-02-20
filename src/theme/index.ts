/**
 * Strata Design System
 * A warm, minimal theme with AI-accented highlights.
 */

export const Colors = {
  /** Warm off-white — primary background */
  background: '#F5F0E8',
  /** Deep charcoal — headers & primary text */
  charcoal: '#1A1A1A',
  /** Burnt orange — AI indicators & active states */
  highlight: '#E07A30',
  /** Muted taupe — secondary / helper text */
  secondary: '#8C8070',
  /** Card surface */
  card: '#FFFFFF',
  /** Card shadow (use with elevation / shadow styles) */
  cardShadow: 'rgba(0, 0, 0, 0.08)',
  /** Pure white — for icons on dark surfaces, etc. */
  white: '#FFFFFF',
  /** Pure black */
  black: '#000000',
  /** Light border / divider */
  border: '#E5E0D8',
  /** Error / destructive */
  error: '#D94040',
  /** Success */
  success: '#3DAF6E',
} as const;

export const FontSize = {
  small: 12,
  body: 14,
  medium: 16,
  large: 20,
  heading: 24,
} as const;

export const BorderRadius = {
  small: 8,
  medium: 16,
  large: 24,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

/** Pre-built card shadow style (iOS + Android) */
export const CardShadow = {
  shadowColor: Colors.cardShadow,
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 1,
  shadowRadius: 8,
  elevation: 3,
} as const;

const Theme = {
  Colors,
  FontSize,
  BorderRadius,
  Spacing,
  CardShadow,
} as const;

export default Theme;
