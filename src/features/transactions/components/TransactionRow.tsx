import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { colors, layout, radius, spacing } from '@/theme';
import { Transaction } from '@/types/transaction';
import { formatIDR } from '@/utils/currency';

interface TransactionRowProps {
  transaction: Transaction;
  onEdit?: (id: string) => void;
  onDelete: (id: string) => void;
  showDivider?: boolean;
}

export function TransactionRow({
  transaction,
  onEdit,
  onDelete,
  showDivider = false,
}: TransactionRowProps) {
  const isIncome = transaction.type === 'income';
  const tone = isIncome ? 'income' : 'expense';
  const badgeBackground = isIncome ? colors.incomeSurface : colors.expenseSurface;
  const iconName = isIncome ? 'arrow-down-outline' : 'arrow-up-outline';

  return (
    <View style={[styles.row, showDivider && styles.divider]}>
      <View style={[styles.iconWrapper, { backgroundColor: badgeBackground }]}>
        <Ionicons name={iconName} size={18} color={colors[tone]} />
      </View>

      <View style={styles.details}>
        <ThemedText variant="body" style={styles.category} numberOfLines={1}>
          {transaction.category}
        </ThemedText>
        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: badgeBackground }]}>
            <ThemedText variant="label" color={tone}>
              {isIncome ? 'Masuk' : 'Keluar'}
            </ThemedText>
          </View>
          <ThemedText
            variant="label"
            color="textSecondary"
            numberOfLines={1}
            style={styles.dateAndNote}>
            {transaction.date}
            {transaction.note ? ` • ${transaction.note}` : ''}
          </ThemedText>
        </View>
      </View>

      <View style={styles.rightGroup}>
        <ThemedText
          variant="body"
          color={tone}
          numeric
          numberOfLines={1}
          style={styles.amount}>
          {isIncome ? '+' : '-'}
          {formatIDR(transaction.amount)}
        </ThemedText>
        <View style={styles.actionRow}>
          {onEdit ? (
            <Pressable
              onPress={() => onEdit(transaction.id)}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={`Edit transaksi ${transaction.category} tanggal ${transaction.date}`}>
              <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => onDelete(transaction.id)}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={`Hapus transaksi ${transaction.category} tanggal ${transaction.date}`}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: layout.touchTargetComfortable,
    paddingVertical: spacing.sm,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    gap: spacing.xs,
  },
  category: {
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  dateAndNote: {
    flexShrink: 1,
  },
  rightGroup: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  amount: {
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionButton: {
    width: layout.touchTargetMin,
    height: layout.touchTargetMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
  pressed: {
    opacity: 0.6,
    backgroundColor: colors.surfaceElevated,
  },
});
