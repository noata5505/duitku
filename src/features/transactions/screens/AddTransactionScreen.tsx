import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { TransactionType, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/types/transaction';
import { TransactionRepository } from '../data/TransactionRepository';
import { validateAmount } from '@/utils/validation';
import { getLocalTodayDate, isValidDateString } from '@/utils/date';

interface AddTransactionScreenProps {
  type: TransactionType;
}

export function AddTransactionScreen({ type }: AddTransactionScreenProps) {
  const db = useSQLiteContext();
  const repo = React.useMemo(() => new TransactionRepository(db), [db]);
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0]);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getLocalTodayDate());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isIncome = type === 'income';

  const handleSubmit = async () => {
    setError(null);
    const validation = validateAmount(amount);
    if (!validation.isValid) {
      setError(validation.error || 'Jumlah tidak valid');
      return;
    }

    if (!isValidDateString(date)) {
      setError('Format tanggal tidak valid (YYYY-MM-DD)');
      return;
    }

    try {
      setIsSubmitting(true);
      await repo.create({
        amount: validation.value,
        type,
        category: selectedCategory,
        note: note.trim() ? note.trim() : null,
        date,
      });
      router.back();
    } catch (err) {
      console.error('Failed to create transaction:', err);
      setError('Gagal menyimpan transaksi ke database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: safeAreaInsets.top + Spacing.three,
            paddingBottom: safeAreaInsets.bottom + Spacing.four,
          },
        ]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </Pressable>
          <ThemedText type="title">
            {isIncome ? 'Tambah Pemasukan' : 'Tambah Pengeluaran'}
          </ThemedText>
        </View>

        <ThemedView type="backgroundElement" style={styles.formCard}>
          {error ? (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorText}>{error}</ThemedText>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <ThemedText type="smallBold">Jumlah (Rp)</ThemedText>
            <TextInput
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  borderColor: 'rgba(150, 150, 150, 0.3)',
                  backgroundColor: theme.background,
                },
              ]}
              placeholder="Contoh: 50000"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              value={amount}
              onChangeText={(text) => {
                const cleaned = text.replace(/\D/g, '');
                setAmount(cleaned);
              }}
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText type="smallBold">Kategori</ThemedText>
            <View style={styles.categoryGrid}>
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: isSelected
                          ? isIncome
                            ? '#2E7D32'
                            : '#C62828'
                          : theme.background,
                        borderColor: isSelected
                          ? isIncome
                            ? '#2E7D32'
                            : '#C62828'
                          : 'rgba(150, 150, 150, 0.3)',
                      },
                    ]}
                    onPress={() => setSelectedCategory(cat)}>
                    <ThemedText
                      style={[
                        styles.categoryChipText,
                        { color: isSelected ? '#FFFFFF' : theme.text },
                      ]}>
                      {cat}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <ThemedText type="smallBold">Tanggal (YYYY-MM-DD)</ThemedText>
            <TextInput
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  borderColor: 'rgba(150, 150, 150, 0.3)',
                  backgroundColor: theme.background,
                },
              ]}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText type="smallBold">Catatan (Opsional)</ThemedText>
            <TextInput
              style={[
                styles.textInput,
                styles.textArea,
                {
                  color: theme.text,
                  borderColor: 'rgba(150, 150, 150, 0.3)',
                  backgroundColor: theme.background,
                },
              ]}
              placeholder="Keterangan tambahan..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
              value={note}
              onChangeText={setNote}
            />
          </View>

          <Pressable
            style={[
              styles.submitButton,
              { backgroundColor: isIncome ? '#2E7D32' : '#C62828' },
              isSubmitting && { opacity: 0.7 },
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}>
            <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
              {isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi'}
            </ThemedText>
          </Pressable>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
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
  formCard: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
  },
  inputGroup: {
    gap: Spacing.one,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  categoryChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 14,
    textTransform: 'capitalize',
  },
  submitButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    marginTop: Spacing.two,
  },
});
