import React from 'react';
import { StyleSheet, ScrollView, Pressable } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface CategoryFilterProps {
  categories: readonly string[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}>
      <Pressable
        style={[
          styles.chip,
          {
            backgroundColor: selectedCategory === null ? '#2E7D32' : theme.backgroundElement,
            borderColor: selectedCategory === null ? '#2E7D32' : 'rgba(150, 150, 150, 0.3)',
          },
        ]}
        onPress={() => onSelectCategory(null)}>
        <ThemedText
          style={[
            styles.chipText,
            { color: selectedCategory === null ? '#FFFFFF' : theme.text },
          ]}>
          Semua
        </ThemedText>
      </Pressable>

      {categories.map((cat) => {
        const isSelected = selectedCategory === cat;
        return (
          <Pressable
            key={cat}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? '#2E7D32' : theme.backgroundElement,
                borderColor: isSelected ? '#2E7D32' : 'rgba(150, 150, 150, 0.3)',
              },
            ]}
            onPress={() => onSelectCategory(cat)}>
            <ThemedText
              style={[
                styles.chipText,
                { color: isSelected ? '#FFFFFF' : theme.text },
              ]}>
              {cat}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});
