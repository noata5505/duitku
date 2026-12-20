import React, { useCallback, useState } from 'react';
import { StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Transaction, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/types/transaction';
import { TransactionRepository } from '../data/TransactionRepository';
import { CategoryFilter } from '../components/CategoryFilter';
import { confirmDeleteTransaction } from '../components/confirmation';

export function TransactionListScreen() {
  const db = useSQLiteContext();
  const repo = React.useMemo(() => new TransactionRepository(db), [db]);
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    try {
      const list = await repo.list(selectedCategory ? { category: selectedCategory } : undefined);
      setTransactions(list);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  }, [repo, selectedCategory]);

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions])
  );

  const handleDelete = (id: string) => {
    confirmDeleteTransaction(async () => {
      try {
        await repo.delete(id);
        await loadTransactions();
      } catch (error) {
        console.error('Failed to delete transaction:', error);
      }
    });
  };

  const allCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  const incomeSubtotal = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenseSubtotal = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const formatIDR = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: safeAreaInsets.top + Spacing.three,
          paddingBottom: safeAreaInsets.bottom + Spacing.four,
        },
      ]}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </Pressable>
          <ThemedText type="title">Daftar Transaksi</ThemedText>
        </View>

        <CategoryFilter
          categories={allCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <ThemedView type="backgroundElement" style={styles.subtotalCard}>
          <View style={styles.subtotalItem}>
            <ThemedText type="small" themeColor="textSecondary">Total Masuk</ThemedText>
            <ThemedText type="smallBold" style={{ color: '#2E7D32' }}>
              +{formatIDR(incomeSubtotal)}
            </ThemedText>
          </View>
          <View style={styles.divider} />
          <View style={styles.subtotalItem}>
            <ThemedText type="small" themeColor="textSecondary">Total Keluar</ThemedText>
            <ThemedText type="smallBold" style={{ color: '#C62828' }}>
              -{formatIDR(expenseSubtotal)}
            </ThemedText>
          </View>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.listContainer}>
          {transactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
                Tidak ada transaksi ditemukan.
              </ThemedText>
            </View>
          ) : (
            <View style={styles.list}>
              {transactions.map((item) => {
                const isIncome = item.type === 'income';
                return (
                  <View key={item.id} style={styles.itemRow}>
                    <View style={styles.itemLeft}>
                      <View
                        style={[
                          styles.badge,
                          { backgroundColor: isIncome ? '#E8F5E9' : '#FFEBEE' },
                        ]}>
                        <ThemedText
                          style={[
                            styles.badgeText,
                            { color: isIncome ? '#2E7D32' : '#C62828' },
                          ]}>
                          {isIncome ? 'Masuk' : 'Keluar'}
                        </ThemedText>
                      </View>
                      <View style={styles.itemDetails}>
                        <ThemedText type="smallBold" numberOfLines={1}>
                          {item.category}
                        </ThemedText>
                        {item.note ? (
                          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                            {item.note}
                          </ThemedText>
                        ) : null}
                        <ThemedText type="small" themeColor="textSecondary">
                          {item.date}
                        </ThemedText>
                      </View>
                    </View>

                    <View style={styles.itemRight}>
                      <ThemedText
                        type="smallBold"
                        style={{ color: isIncome ? '#2E7D32' : '#C62828' }}>
                        {isIncome ? '+' : '-'}{formatIDR(item.amount)}
                      </ThemedText>
                      <Pressable
                        onPress={() => handleDelete(item.id)}
                        style={styles.deleteButton}
                        hitSlop={8}>
                        <Ionicons name="trash-outline" size={16} color="#C62828" />
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.four,
  },
  container: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  backButton: {
    padding: Spacing.one,
  },
  subtotalCard: {
    flexDirection: 'row',
    borderRadius: Spacing.three,
    padding: Spacing.three,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  subtotalItem: {
    alignItems: 'center',
    gap: 2,
    flex: 1,
  },
  divider: {
    width: 1,
    height: '80%',
    backgroundColor: 'rgba(150, 150, 150, 0.2)',
  },
  listContainer: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
  },
  emptyContainer: {
    paddingVertical: Spacing.five,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  list: {
    gap: Spacing.three,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(150, 150, 150, 0.2)',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flex: 1,
    marginRight: Spacing.two,
  },
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Spacing.one,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  itemDetails: {
    flex: 1,
    gap: 2,
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  deleteButton: {
    padding: 2,
  },
});
