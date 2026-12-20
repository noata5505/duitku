import React, { useCallback, useState } from 'react';
import { StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { TransactionRepository } from '../data/TransactionRepository';
import { Transaction, TransactionSummary } from '@/types/transaction';
import { getLocalTodayDate } from '@/utils/date';
import { SummaryCard } from '../components/SummaryCard';
import { RecentTransactionsList } from '../components/RecentTransactionsList';

export function DashboardScreen() {
  const db = useSQLiteContext();
  const repo = React.useMemo(() => new TransactionRepository(db), [db]);
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();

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
      const list = await repo.list();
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

  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <View>
            <ThemedText type="small" themeColor="textSecondary">
              Pencatatan Keuangan
            </ThemedText>
            <ThemedText type="title">UangKu</ThemedText>
          </View>
        </View>

        <SummaryCard todayExpense={todayExpense} monthlySummary={monthlySummary} />

        <View style={styles.quickActions}>
          <Pressable
            style={[styles.actionButton, styles.incomeButton]}
            onPress={() => router.push('/transactions/add-income' as any)}>
            <Ionicons name="add-circle-outline" size={20} color="#2E7D32" />
            <ThemedText type="smallBold" style={{ color: '#2E7D32' }}>
              + Pemasukan
            </ThemedText>
          </Pressable>

          <Pressable
            style={[styles.actionButton, styles.expenseButton]}
            onPress={() => router.push('/transactions/add-expense' as any)}>
            <Ionicons name="remove-circle-outline" size={20} color="#C62828" />
            <ThemedText type="smallBold" style={{ color: '#C62828' }}>
              + Pengeluaran
            </ThemedText>
          </Pressable>
        </View>

        <RecentTransactionsList
          transactions={recentTransactions}
          onDelete={handleDelete}
          onViewAll={() => router.push('/transactions/list' as any)}
        />
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  container: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
    gap: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  incomeButton: {
    backgroundColor: '#E8F5E9',
  },
  expenseButton: {
    backgroundColor: '#FFEBEE',
  },
});
