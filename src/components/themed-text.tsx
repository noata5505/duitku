import { StyleSheet, Text, type TextProps } from 'react-native';

import {
  colors,
  tabularNums,
  typography,
  type ColorRole,
  type TypographyVariant,
} from '@/theme';

export type ThemedTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: ColorRole;
  numeric?: boolean;
};

export function ThemedText({
  variant = 'body',
  color = 'textPrimary',
  numeric = false,
  style,
  ...rest
}: ThemedTextProps) {
  return (
    <Text
      style={[
        styles.base,
        typography[variant],
        { color: colors[color] },
        numeric ? tabularNums : null,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
