import React from 'react';
import { StyleSheet, View, Pressable, Alert } from 'react-native';
import { Transaction } from '@/types/transaction';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface RecentTransactionsListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onViewAll: () => void;
}

export function RecentTransactionsList({
  transactions,
  onDelete,
  onViewAll,
}: RecentTransactionsListProps) {
  const formatIDR = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  const handleDeleteConfirm = (id: string) => {
    Alert.alert(
      'Hapus Transaksi',
      'Apakah Anda yakin ingin menghapus transaksi ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => onDelete(id),
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <ThemedView type="backgroundElement" style={styles.container}>
      <View style={styles.headerRow}>
        <ThemedText type="subtitle">10 Transaksi Terbaru</ThemedText>
        <Pressable onPress={onViewAll}>
          <ThemedText type="linkPrimary">Lihat semua</ThemedText>
        </Pressable>
      </View>

      {transactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Belum ada transaksi tercatat.
          </ThemedText>
        </View>
      ) : (
        <View style={styles.list}>
          {transactions.slice(0, 10).map((item) => {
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
                    onPress={() => handleDeleteConfirm(item.id)}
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
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: Spacing.four,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  list: {
    gap: Spacing.two,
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
