import type { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  background: '#0D0F1D',
  surface: '#171A2E',
  surfaceElevated: '#212542',
  border: '#2A2F4F',
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8',
  accent: '#6366F1',
  accentPressed: '#4F46E5',
  income: '#10B981',
  expense: '#EF4444',
  danger: '#DC2626',
  incomeSurface: '#10B98120',
  expenseSurface: '#EF444420',
  accentSurface: '#6366F120',
  dangerSurface: '#DC262620',
  placeholder: '#94A3B880',
  white: '#FFFFFF',
} as const;

export type ColorRole = keyof typeof colors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  card: 16,
  control: 12,
  chip: 8,
  pill: 20,
} as const;

export const typography = {
  displayLarge: { fontSize: 32, lineHeight: 40, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  subheading: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const tabularNums: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export const layout = {
  maxContentWidth: 800,
  touchTargetMin: 44,
  touchTargetComfortable: 48,
  screenPadding: spacing.lg,
  sectionGap: spacing.lg,
} as const;

export const cardSurface: ViewStyle = {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.card,
  elevation: 2,
};
