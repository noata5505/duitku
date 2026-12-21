import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { colors, layout, radius, spacing } from '@/theme';
import { Transaction, TransactionSummary } from '@/types/transaction';
import { getLocalTodayDate } from '@/utils/date';
import { RecentTransactionsList } from '../components/RecentTransactionsList';
import { SummaryCard } from '../components/SummaryCard';
import { TransactionRepository } from '../data/TransactionRepository';

export function DashboardScreen() {
  const db = useSQLiteContext();
  const repo = React.useMemo(() => new TransactionRepository(db), [db]);
  const safeAreaInsets = useSafeAreaInsets();

  const [todayExpense, setTodayExpense] = useState<number>(0);
  const [monthlySummary, setMonthlySummary] = useState<TransactionSummary>({
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  const loadData = useCallback(async () => {
    try {
      const today = getLocalTodayDate();
      const [year, month] = today.split('-');
      const startOfMonth = `${year}-${month}-01`;
      const lastDay = new Date(Number(year), Number(month), 0).getDate();
      const endOfMonth = `${year}-${month}-${String(lastDay).padStart(2, '0')}`;

      // Today expense summary
      const todaySum = await repo.getSummary(today, today);
      setTodayExpense(todaySum.totalExpense);

      // Monthly summary
      const monthSum = await repo.getSummary(startOfMonth, endOfMonth);
      setMonthlySummary(monthSum);

      // List transactions
      const list = await repo.list({ limit: 10 });
      setRecentTransactions(list);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }, [repo]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleDelete = async (id: string) => {
    try {
      await repo.delete(id);
      await loadData();
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    }
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: safeAreaInsets.top + spacing.lg,
          paddingBottom: safeAreaInsets.bottom + spacing.xl,
        },
      ]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <ThemedText variant="label" color="textSecondary">
              Pencatatan Keuangan
            </ThemedText>
            <ThemedText variant="heading">UangKu</ThemedText>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="wallet-outline" size={20} color={colors.accent} />
          </View>
        </View>

        <SummaryCard todayExpense={todayExpense} monthlySummary={monthlySummary} />

        <View style={styles.quickActions}>
          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.incomeButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push({ pathname: '/transactions/add' as any, params: { type: 'income' } })}
            accessibilityRole="button"
            accessibilityLabel="Tambah pemasukan">
            <Ionicons name="add-circle-outline" size={20} color={colors.income} />
            <ThemedText variant="body" color="income" style={styles.actionText}>
              Pemasukan
            </ThemedText>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              styles.expenseButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push({ pathname: '/transactions/add' as any, params: { type: 'expense' } })}
            accessibilityRole="button"
            accessibilityLabel="Tambah pengeluaran">
            <Ionicons name="remove-circle-outline" size={20} color={colors.expense} />
            <ThemedText variant="body" color="expense" style={styles.actionText}>
              Pengeluaran
            </ThemedText>
          </Pressable>
        </View>

        <RecentTransactionsList
          transactions={recentTransactions}
          onEdit={(id) => router.push({ pathname: '/transactions/edit', params: { id } })}
          onDelete={handleDelete}
          onViewAll={() => router.push('/transactions/list')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSurface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: layout.touchTargetComfortable,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  incomeButton: {
    backgroundColor: colors.incomeSurface,
    borderColor: colors.border,
  },
  expenseButton: {
    backgroundColor: colors.expenseSurface,
    borderColor: colors.border,
  },
  actionText: {
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});
