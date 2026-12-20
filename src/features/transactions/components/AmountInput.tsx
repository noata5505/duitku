import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { colors, radius, spacing, tabularNums, typography } from '@/theme';

interface AmountInputProps {
  value: string;
  onChangeText: (value: string) => void;
  hasError?: boolean;
}

export function AmountInput({ value, onChangeText, hasError = false }: AmountInputProps) {
  return (
    <View style={[styles.container, hasError && styles.containerError]}>
      <ThemedText variant="displayLarge" color="textSecondary" numeric>
        Rp
      </ThemedText>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => onChangeText(text.replace(/\D/g, ''))}
        keyboardType="number-pad"
        inputMode="numeric"
        placeholder="0"
        placeholderTextColor={colors.placeholder}
        selectionColor={colors.accent}
        maxLength={15}
        accessibilityLabel="Nominal dalam Rupiah"
        accessibilityHint="Masukkan angka bulat tanpa titik atau koma"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
  },
  containerError: {
    borderColor: colors.danger,
  },
  input: {
    ...typography.displayLarge,
    ...tabularNums,
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
});
