import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { cardSurface, colors, layout, spacing } from '@/theme';
import { Transaction } from '@/types/transaction';
import { confirmDeleteTransaction } from './confirmation';
import { TransactionRow } from './TransactionRow';

interface RecentTransactionsListProps {
  transactions: Transaction[];
  onEdit?: (id: string) => void;
  onDelete: (id: string) => void;
  onViewAll: () => void;
}

export function RecentTransactionsList({
  transactions,
  onEdit,
  onDelete,
  onViewAll,
}: RecentTransactionsListProps) {
  const handleDeleteConfirm = (id: string) => {
    confirmDeleteTransaction(() => onDelete(id));
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <ThemedText variant="heading">Transaksi Terbaru</ThemedText>
        <Pressable
          onPress={onViewAll}
          style={({ pressed }) => [styles.viewAllButton, pressed && styles.pressed]}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel="Lihat semua transaksi">
          <ThemedText variant="body" color="accent" style={styles.viewAllText}>
            Lihat semua
          </ThemedText>
          <Ionicons name="chevron-forward" size={16} color={colors.accent} />
        </Pressable>
      </View>

      {transactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={28} color={colors.textSecondary} />
          <ThemedText variant="body" color="textSecondary" style={styles.emptyText}>
            Belum ada transaksi tercatat.
          </ThemedText>
        </View>
      ) : (
        <View style={styles.list}>
          {transactions.map((item, index) => (
            <TransactionRow
              key={item.id}
              transaction={item}
              onEdit={onEdit}
              onDelete={handleDeleteConfirm}
              showDivider={index < transactions.length - 1}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: layout.touchTargetMin,
    paddingLeft: spacing.sm,
  },
  viewAllText: {
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.7,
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
