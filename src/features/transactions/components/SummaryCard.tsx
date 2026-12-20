import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TransactionSummary } from '@/types/transaction';
import { Spacing } from '@/constants/theme';

interface SummaryCardProps {
  todayExpense: number;
  monthlySummary: TransactionSummary;
}

export function SummaryCard({ todayExpense, monthlySummary }: SummaryCardProps) {
  const formatIDR = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText type="subtitle" style={styles.cardTitle}>
        Ringkasan Keuangan
      </ThemedText>

      <View style={styles.row}>
        <View style={styles.item}>
          <ThemedText type="small" themeColor="textSecondary">
            Pengeluaran Hari Ini
          </ThemedText>
          <ThemedText type="smallBold" style={styles.expenseText}>
            {formatIDR(todayExpense)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.monthlyGrid}>
        <View style={styles.monthlyItem}>
          <ThemedText type="small" themeColor="textSecondary">
            Pemasukan Bulan Ini
          </ThemedText>
          <ThemedText type="smallBold" style={styles.incomeText}>
            {formatIDR(monthlySummary.totalIncome)}
          </ThemedText>
        </View>

        <View style={styles.monthlyItem}>
          <ThemedText type="small" themeColor="textSecondary">
            Pengeluaran Bulan Ini
          </ThemedText>
          <ThemedText type="smallBold" style={styles.expenseText}>
            {formatIDR(monthlySummary.totalExpense)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.netContainer}>
        <ThemedText type="small" themeColor="textSecondary">
          Saldo Bulan Ini
        </ThemedText>
        <ThemedText
          type="title"
          style={[
            styles.netText,
            { color: monthlySummary.netBalance >= 0 ? '#2E7D32' : '#C62828' },
          ]}>
          {formatIDR(monthlySummary.netBalance)}
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  cardTitle: {
    marginBottom: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(150, 150, 150, 0.2)',
    marginVertical: Spacing.one,
  },
  monthlyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  monthlyItem: {
    flex: 1,
  },
  incomeText: {
    color: '#2E7D32',
  },
  expenseText: {
    color: '#C62828',
  },
  netContainer: {
    marginTop: Spacing.one,
    alignItems: 'flex-start',
  },
  netText: {
    fontSize: 22,
    fontWeight: '700',
  },
});
