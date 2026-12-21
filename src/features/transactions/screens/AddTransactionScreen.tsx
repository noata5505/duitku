import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import {
  cardSurface,
  colors,
  layout,
  radius,
  spacing,
  tabularNums,
  typography,
} from '@/theme';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, TransactionType } from '@/types/transaction';
import { getLocalTodayDate, isValidDateString } from '@/utils/date';
import { validateAmount, validateCustomCategory } from '@/utils/validation';
import { AmountInput } from '../components/AmountInput';
import { CategoryChips } from '../components/CategoryChips';
import { TransactionRepository } from '../data/TransactionRepository';

interface AddTransactionScreenProps {
  type?: TransactionType;
  transactionId?: string;
}

export function AddTransactionScreen({ type: initialType, transactionId }: AddTransactionScreenProps) {
  const db = useSQLiteContext();
  const repo = React.useMemo(() => new TransactionRepository(db), [db]);
  const safeAreaInsets = useSafeAreaInsets();

  const isEditMode = Boolean(transactionId);
  const [isLoadingTransaction, setIsLoadingTransaction] = useState(isEditMode);
  const [loadError, setLoadError] = useState(false);

  // If initialType is provided (e.g. from Dashboard shortcut), preselect it. Otherwise null.
  const [transactionType, setTransactionType] = useState<TransactionType | null>(
    initialType ?? null
  );

  const categories = transactionType === 'income' ? INCOME_CATEGORIES : transactionType === 'expense' ? EXPENSE_CATEGORIES : [];

  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialType === 'income' ? INCOME_CATEGORIES[0] : initialType === 'expense' ? EXPENSE_CATEGORIES[0] : ''
  );
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [customCategoryError, setCustomCategoryError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getLocalTodayDate());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!transactionId) return;
    let isMounted = true;
    (async () => {
      try {
        setIsLoadingTransaction(true);
        setLoadError(false);
        const tx = await repo.getById(transactionId);
        if (!isMounted) return;
        if (!tx) {
          setLoadError(true);
        } else {
          setTransactionType(tx.type);
          setAmount(String(tx.amount));
          // Handle custom category: if category is not in standard list, set to 'lainnya' with custom input
          const isCustomCategory = tx.type === 'income'
            ? !INCOME_CATEGORIES.includes(tx.category as any)
            : !EXPENSE_CATEGORIES.includes(tx.category as any);
          if (isCustomCategory) {
            setSelectedCategory('lainnya');
            setCustomCategoryInput(tx.category);
          } else {
            setSelectedCategory(tx.category);
            setCustomCategoryInput('');
          }
          setNote(tx.note ?? '');
          setDate(tx.date);
        }
      } catch (err) {
        console.error('Failed to load transaction for edit:', err);
        if (isMounted) setLoadError(true);
      } finally {
        if (isMounted) setIsLoadingTransaction(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [repo, transactionId]);

  // Handle type change via Segmented Control
  const handleTypeChange = (newType: TransactionType) => {
    if (isEditMode) return; // Immutable in edit mode
    setTransactionType(newType);
    setCustomCategoryInput(''); // Reset custom category input
    setCustomCategoryError(null);
    const newCategories = newType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    // Keep category if valid for new type, otherwise reset to first
    if (!selectedCategory || !newCategories.includes(selectedCategory as any)) {
      setSelectedCategory(newCategories[0]);
    }
  };

  const isIncome = transactionType === 'income';
  const hasAmountError = error?.startsWith('Nominal') ?? false;

  const handleSubmit = async () => {
    setError(null);
    setCustomCategoryError(null);
    if (!transactionType) {
      setError('Pilih tipe transaksi terlebih dahulu.');
      return;
    }

    const validation = validateAmount(amount);
    if (!validation.isValid) {
      setError(validation.error || 'Jumlah tidak valid');
      return;
    }

    if (!isValidDateString(date)) {
      setError('Format tanggal tidak valid (YYYY-MM-DD)');
      return;
    }

    // Determine the final category value
    let finalCategory: string;
    if (selectedCategory === 'lainnya') {
      const existingCategories = transactionType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      const customValidation = validateCustomCategory(customCategoryInput, existingCategories);
      if (!customValidation.isValid) {
        setCustomCategoryError(customValidation.error || 'Kategori custom tidak valid');
        return;
      }
      finalCategory = customValidation.value;
    } else {
      finalCategory = selectedCategory || categories[0];
    }

    try {
      setIsSubmitting(true);
      if (isEditMode && transactionId) {
        await repo.updateTransaction(transactionId, {
          amount: validation.value,
          category: finalCategory,
          note: note.trim() ? note.trim() : null,
          date,
        });
      } else {
        await repo.create({
          amount: validation.value,
          type: transactionType,
          category: finalCategory,
          note: note.trim() ? note.trim() : null,
          date,
        });
      }
      router.back();
    } catch (err) {
      console.error('Failed to save transaction:', err);
      setError(
        isEditMode
          ? 'Gagal menyimpan perubahan ke database.'
          : 'Gagal menyimpan transaksi ke database.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Determine header title
  const getHeaderTitle = () => {
    if (isEditMode) {
      if (isLoadingTransaction || loadError) {
        return 'Edit Transaksi';
      }
      return isIncome ? 'Edit Pemasukan' : 'Edit Pengeluaran';
    }
    return 'Tambah Transaksi';
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.contentContainer,
          {
            paddingTop: safeAreaInsets.top + spacing.lg,
            paddingBottom: safeAreaInsets.bottom + spacing.xl,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <ScreenHeader
            title={getHeaderTitle()}
            onBack={() => router.back()}
            right={
              isEditMode && !isLoadingTransaction && !loadError ? (
                <View
                  style={[
                    styles.typeBadge,
                    {
                      backgroundColor: isIncome
                        ? colors.incomeSurface
                        : colors.expenseSurface,
                    },
                  ]}>
                  <ThemedText variant="label" color={isIncome ? 'income' : 'expense'}>
                    {isIncome ? 'Masuk' : 'Keluar'}
                  </ThemedText>
                </View>
              ) : null
            }
          />

          {isLoadingTransaction ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={colors.accent} />
              <ThemedText variant="body" color="textSecondary">
                Memuat transaksi...
              </ThemedText>
            </View>
          ) : loadError ? (
            <View style={styles.loadingContainer}>
              <Ionicons name="alert-circle-outline" size={28} color={colors.danger} />
              <ThemedText variant="body" color="textSecondary" style={styles.errorTextCenter}>
                Transaksi tidak ditemukan.
              </ThemedText>
              <Pressable
                style={({ pressed }) => [styles.backButtonSecondary, pressed && styles.pressed]}
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="Kembali">
                <ThemedText variant="subheading" color="textPrimary">
                  Kembali
                </ThemedText>
              </Pressable>
            </View>
          ) : (
            <View style={styles.formCard}>
              {error ? (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
                  <ThemedText variant="body" color="danger" style={styles.errorText}>
                    {error}
                  </ThemedText>
                </View>
              ) : null}

              {/* Segmented Control for Type Selection (Hidden or immutable in edit mode) */}
              {!isEditMode && (
                <View style={styles.inputGroup}>
                  <ThemedText variant="label" color="textSecondary">
                    Tipe Transaksi
                  </ThemedText>
                  <View style={styles.segmentedControl}>
                    <Pressable
                      style={[
                        styles.segmentButton,
                        transactionType === 'income' && styles.segmentButtonIncomeActive,
                      ]}
                      onPress={() => handleTypeChange('income')}
                      accessibilityRole="button"
                      accessibilityState={{ selected: transactionType === 'income' }}
                      accessibilityLabel="Pilih Pemasukan">
                      <ThemedText
                        variant="body"
                        color={transactionType === 'income' ? 'income' : 'textSecondary'}
                        style={styles.segmentText}>
                        Pemasukan
                      </ThemedText>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.segmentButton,
                        transactionType === 'expense' && styles.segmentButtonExpenseActive,
                      ]}
                      onPress={() => handleTypeChange('expense')}
                      accessibilityRole="button"
                      accessibilityState={{ selected: transactionType === 'expense' }}
                      accessibilityLabel="Pilih Pengeluaran">
                      <ThemedText
                        variant="body"
                        color={transactionType === 'expense' ? 'expense' : 'textSecondary'}
                        style={styles.segmentText}>
                        Pengeluaran
                      </ThemedText>
                    </Pressable>
                  </View>
                </View>
              )}

              <View style={styles.inputGroup}>
                <ThemedText variant="label" color="textSecondary">
                  Jumlah (Rp)
                </ThemedText>
                <AmountInput value={amount} onChangeText={setAmount} hasError={hasAmountError} />
              </View>

              {transactionType && (
                <View style={styles.inputGroup}>
                  <ThemedText variant="label" color="textSecondary">
                    Kategori
                  </ThemedText>
                  <CategoryChips
                    categories={categories}
                    selectedCategory={selectedCategory || categories[0]}
                    onSelectCategory={(category) => {
                      if (category) {
                        setSelectedCategory(category);
                        setCustomCategoryError(null);
                        // Reset custom input when switching away from 'lainnya'
                        if (category !== 'lainnya') {
                          setCustomCategoryInput('');
                        }
                      }
                    }}
                  />

                  {/* Custom category input when 'lainnya' is selected */}
                  {selectedCategory === 'lainnya' && (
                    <View style={styles.customCategoryContainer}>
                      <ThemedText variant="label" color="textSecondary">
                        Nama Kategori Custom
                      </ThemedText>
                      <TextInput
                        style={[styles.textInput, customCategoryError && styles.inputError]}
                        value={customCategoryInput}
                        onChangeText={(text) => {
                          setCustomCategoryInput(text);
                          setCustomCategoryError(null);
                        }}
                        placeholder="Contoh: Hadiah ulang tahun"
                        placeholderTextColor={colors.placeholder}
                        selectionColor={colors.accent}
                        maxLength={30}
                        autoCapitalize="none"
                        autoCorrect={false}
                        accessibilityLabel="Nama kategori custom"
                        accessibilityHint="Masukkan nama kategori Anda sendiri maksimal 30 karakter"
                      />
                      {customCategoryError ? (
                        <ThemedText variant="body" color="danger" style={styles.customCategoryError}>
                          {customCategoryError}
                        </ThemedText>
                      ) : null}
                    </View>
                  )}
                </View>
              )}

              <View style={styles.inputGroup}>
                <ThemedText variant="label" color="textSecondary">
                  Tanggal (YYYY-MM-DD)
                </ThemedText>
                <TextInput
                  style={styles.textInput}
                  value={date}
                  onChangeText={setDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.placeholder}
                  selectionColor={colors.accent}
                  maxLength={10}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Tanggal transaksi format tahun bulan tanggal"
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText variant="label" color="textSecondary">
                  Catatan (Opsional)
                </ThemedText>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Keterangan tambahan..."
                  placeholderTextColor={colors.placeholder}
                  selectionColor={colors.accent}
                  multiline
                  numberOfLines={3}
                  maxLength={200}
                  value={note}
                  onChangeText={setNote}
                  accessibilityLabel="Catatan transaksi opsional"
                />
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && styles.submitButtonPressed,
                  (!transactionType || isSubmitting) && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={!transactionType || isSubmitting}
                accessibilityRole="button"
                accessibilityState={{ disabled: !transactionType || isSubmitting }}
                accessibilityLabel={isEditMode ? 'Simpan perubahan transaksi' : 'Simpan transaksi'}>
                <ThemedText variant="subheading" color="white" style={styles.submitText}>
                  {isSubmitting
                    ? 'Menyimpan...'
                    : isEditMode
                    ? 'Simpan Perubahan'
                    : 'Simpan Transaksi'}
                </ThemedText>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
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
  typeBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  formCard: {
    ...cardSurface,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  loadingContainer: {
    ...cardSurface,
    minHeight: 240,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  errorTextCenter: {
    textAlign: 'center',
  },
  backButtonSecondary: {
    minHeight: layout.touchTargetComfortable,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
    marginTop: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.control,
    backgroundColor: colors.dangerSurface,
  },
  errorText: {
    flex: 1,
  },
  inputGroup: {
    gap: spacing.sm,
  },
  customCategoryContainer: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  inputError: {
    borderColor: colors.danger,
  },
  customCategoryError: {
    marginTop: spacing.xs,
  },
  segmentedControl: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segmentButton: {
    flex: 1,
    minHeight: layout.touchTargetComfortable,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
  },
  segmentButtonIncomeActive: {
    backgroundColor: colors.incomeSurface,
    borderColor: colors.income,
  },
  segmentButtonExpenseActive: {
    backgroundColor: colors.expenseSurface,
    borderColor: colors.expense,
  },
  segmentText: {
    fontWeight: '600',
  },
  textInput: {
    ...typography.subheading,
    minHeight: layout.touchTargetComfortable,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  submitButton: {
    minHeight: layout.touchTargetComfortable,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.control,
    backgroundColor: colors.accent,
  },
  submitButtonPressed: {
    backgroundColor: colors.accentPressed,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    ...tabularNums,
    fontWeight: '600',
  },
});
