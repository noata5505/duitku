import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { colors, layout, radius, spacing } from '@/theme';

interface CategoryChipsProps {
  categories: readonly string[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  includeAll?: boolean;
}

interface CategoryOption {
  label: string;
  value: string | null;
}

export function CategoryChips({
  categories,
  selectedCategory,
  onSelectCategory,
  includeAll = false,
}: CategoryChipsProps) {
  const options: CategoryOption[] = [
    ...(includeAll ? [{ label: 'Semua', value: null }] : []),
    ...categories.map((category) => ({ label: category, value: category })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}>
      {options.map((option, index) => {
        const isSelected = selectedCategory === option.value;
        return (
          <Pressable
            key={`${option.value ?? 'all'}-${index}`}
            onPress={() => onSelectCategory(option.value)}
            style={({ pressed }) => [
              styles.chip,
              isSelected ? styles.chipSelected : styles.chipIdle,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`Kategori ${option.label}`}>
            <ThemedText
              variant="body"
              color={isSelected ? 'white' : 'textSecondary'}
              style={styles.chipText}>
              {option.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    minHeight: layout.touchTargetMin,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  chipSelected: {
    backgroundColor: colors.accent,
  },
  chipIdle: {
    backgroundColor: colors.surfaceElevated,
  },
  pressed: {
    opacity: 0.75,
  },
  chipText: {
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});
