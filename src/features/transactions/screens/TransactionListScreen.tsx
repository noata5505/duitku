import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View, Alert, Pressable, ActivityIndicator } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { cardSurface, colors, layout, radius, spacing } from '@/theme';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, Transaction } from '@/types/transaction';
import { formatIDR } from '@/utils/currency';
import { getLocalTodayDate } from '@/utils/date';
import { CategoryChips } from '../components/CategoryChips';
import { TransactionRow } from '../components/TransactionRow';
import { confirmDeleteTransaction } from '../components/confirmation';
import { TransactionRepository } from '../data/TransactionRepository';
import { calculateTransactionSummary } from '../utils/summary';
import { formatTransactionsCsv } from '../utils/csv';

export function TransactionListScreen() {
  const db = useSQLiteContext();
  const repo = React.useMemo(() => new TransactionRepository(db), [db]);
  const safeAreaInsets = useSafeAreaInsets();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [allDistinctCategories, setAllDistinctCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const loadTransactions = useCallback(async () => {
    try {
      const [list, allRows] = await Promise.all([
        repo.list(selectedCategory ? { category: selectedCategory } : undefined),
        repo.list(),
      ]);
      setTransactions(list);
      const standardCategories = Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]));
      const customCategories = allRows
        .map((t) => t.category)
        .filter((c) => !standardCategories.some((sc) => sc === c));
      setAllDistinctCategories(Array.from(new Set([...standardCategories, ...customCategories])));
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  }, [repo, selectedCategory]);

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const rows = await repo.list(selectedCategory ? { category: selectedCategory } : undefined);
      if (rows.length === 0) {
        Alert.alert(
          'Tidak Ada Transaksi',
          'Belum ada transaksi yang sesuai untuk diekspor.',
          [{ text: 'OK' }]
        );
        return;
      }
      const csv = formatTransactionsCsv(rows);
      const filename = `uangku-transaksi-${getLocalTodayDate()}.csv`;
      const file = new File(Paths.cache, filename);
      await file.write(csv);

      const available = await Sharing.isAvailableAsync();
      if (!available) {
        throw new Error('Sharing not available');
      }
      await Sharing.shareAsync(file.uri, {
        mimeType: 'text/csv',
        dialogTitle: 'Bagikan Laporan CSV',
      });
    } catch (error) {
      console.error('Failed to export report:', error);
      Alert.alert(
        'Gagal Mengekspor Laporan',
        'Laporan CSV gagal dibuat atau dibagikan. Pastikan ruang penyimpanan cukup, lalu coba lagi.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsExporting(false);
    }
  };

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

  const allCategories = allDistinctCategories;

  const { totalIncome: incomeSubtotal, totalExpense: expenseSubtotal } =
    calculateTransactionSummary(transactions);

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
        <ScreenHeader title="Daftar Transaksi" onBack={() => router.back()} />

        <View style={styles.exportToolbarContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.exportButton,
              pressed && styles.exportButtonPressed,
              isExporting && styles.exportButtonDisabled,
            ]}
            onPress={handleExport}
            disabled={isExporting}
            accessibilityRole="button"
            accessibilityLabel="Ekspor laporan ke CSV"
            accessibilityState={{ disabled: isExporting, busy: isExporting }}>
            {isExporting ? (
              <>
                <ActivityIndicator size="small" color={colors.accent} />
                <ThemedText variant="subheading" color="textPrimary" style={styles.exportButtonText}>
                  Mengekspor...
                </ThemedText>
              </>
            ) : (
              <>
                <Ionicons name="share-outline" size={20} color={colors.accent} />
                <ThemedText variant="subheading" color="textPrimary" style={styles.exportButtonText}>
                  Ekspor Laporan
                </ThemedText>
              </>
            )}
          </Pressable>
          <ThemedText
            variant="label"
            color="textSecondary"
            style={styles.exportScopeCaption}
            numberOfLines={1}>
            {selectedCategory
              ? `Cakupan ekspor: Kategori ${selectedCategory}`
              : 'Cakupan ekspor: Semua transaksi'}
          </ThemedText>
        </View>

        <CategoryChips
          categories={allCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          includeAll
        />

        <View style={styles.subtotalCard}>
          <View style={styles.subtotalItem}>
            <View style={styles.subtotalLabelRow}>
              <Ionicons name="arrow-down-circle-outline" size={14} color={colors.income} />
              <ThemedText variant="label" color="textSecondary">
                Total Masuk
              </ThemedText>
            </View>
            <ThemedText variant="subheading" color="income" numeric>
              +{formatIDR(incomeSubtotal)}
            </ThemedText>
          </View>
          <View style={styles.divider} />
          <View style={styles.subtotalItem}>
            <View style={styles.subtotalLabelRow}>
              <Ionicons name="arrow-up-circle-outline" size={14} color={colors.expense} />
              <ThemedText variant="label" color="textSecondary">
                Total Keluar
              </ThemedText>
            </View>
            <ThemedText variant="subheading" color="expense" numeric>
              -{formatIDR(expenseSubtotal)}
            </ThemedText>
          </View>
        </View>

        <View style={styles.listCard}>
          {transactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={28} color={colors.textSecondary} />
              <ThemedText variant="body" color="textSecondary" style={styles.emptyText}>
                Tidak ada transaksi ditemukan.
              </ThemedText>
            </View>
          ) : (
            <View style={styles.list}>
              {transactions.map((item, index) => (
                <TransactionRow
                  key={item.id}
                  transaction={item}
                  onEdit={(id) => router.push({ pathname: '/transactions/edit', params: { id } })}
                  onDelete={handleDelete}
                  showDivider={index < transactions.length - 1}
                />
              ))}
            </View>
          )}
        </View>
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
  exportToolbarContainer: {
    gap: spacing.xs,
  },
  exportButton: {
    minHeight: layout.touchTargetComfortable,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.control,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exportButtonPressed: {
    opacity: 0.75,
  },
  exportButtonDisabled: {
    opacity: 0.6,
  },
  exportButtonText: {
    fontWeight: '600',
  },
  exportScopeCaption: {
    textAlign: 'center',
  },
  subtotalCard: {
    ...cardSurface,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  subtotalItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  subtotalLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  listCard: {
    ...cardSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  emptyContainer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    textAlign: 'center',
  },
  list: {
    gap: 0,
  },
});
