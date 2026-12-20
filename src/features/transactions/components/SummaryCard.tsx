import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { cardSurface, colors, radius, spacing } from '@/theme';
import { TransactionSummary } from '@/types/transaction';
import { formatIDR } from '@/utils/currency';

interface SummaryCardProps {
  todayExpense: number;
  monthlySummary: TransactionSummary;
}

export function SummaryCard({ todayExpense, monthlySummary }: SummaryCardProps) {
  const isPositiveBalance = monthlySummary.netBalance >= 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <ThemedText variant="subheading">Ringkasan Keuangan</ThemedText>
        <View style={styles.periodBadge}>
          <ThemedText variant="label" color="accent">
            Bulan Ini
          </ThemedText>
        </View>
      </View>

      <View style={styles.balanceBlock}>
        <ThemedText variant="label" color="textSecondary">
          Saldo Bulan Ini
        </ThemedText>
        <ThemedText
          variant="displayLarge"
          color={isPositiveBalance ? 'income' : 'expense'}
          numeric
          numberOfLines={1}>
          {formatIDR(monthlySummary.netBalance)}
        </ThemedText>
      </View>

      <View style={styles.divider} />

      <View style={styles.grid}>
        <View style={styles.gridItem}>
          <View style={styles.labelRow}>
            <Ionicons name="arrow-down-circle-outline" size={14} color={colors.income} />
            <ThemedText variant="label" color="textSecondary">
              Pemasukan
            </ThemedText>
          </View>
          <ThemedText variant="subheading" color="income" numeric numberOfLines={1}>
            {formatIDR(monthlySummary.totalIncome)}
          </ThemedText>
        </View>

        <View style={styles.gridItem}>
          <View style={styles.labelRow}>
            <Ionicons name="arrow-up-circle-outline" size={14} color={colors.expense} />
            <ThemedText variant="label" color="textSecondary">
              Pengeluaran
            </ThemedText>
          </View>
          <ThemedText variant="subheading" color="expense" numeric numberOfLines={1}>
            {formatIDR(monthlySummary.totalExpense)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.todayRow}>
        <View style={styles.todayLabel}>
          <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
          <ThemedText variant="label" color="textSecondary" numberOfLines={1}>
            Pengeluaran Hari Ini
          </ThemedText>
        </View>
        <ThemedText variant="subheading" color="expense" numeric numberOfLines={1}>
          {formatIDR(todayExpense)}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardSurface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  periodBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSurface,
  },
  balanceBlock: {
    gap: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  gridItem: {
    flex: 1,
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  todayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    backgroundColor: colors.surfaceElevated,
  },
  todayLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
});
