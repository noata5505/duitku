import { validateAmount, validateCustomCategory } from '../utils/validation';
import { getLocalTodayDate, isValidDateString } from '../utils/date';
import { formatIDR } from '../utils/currency';
import { calculateTransactionSummary } from '../features/transactions/utils/summary';
import { Transaction } from '../types/transaction';

function makeTransaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: 'tx-1',
    amount: 1000,
    type: 'expense',
    category: 'lainnya',
    note: null,
    date: '2026-12-20',
    created_at: 1,
    updated_at: 1,
    owner_id: null,
    ...overrides,
  };
}

describe('Validation Helpers', () => {
  test('validateAmount accepts positive integer strings', () => {
    expect(validateAmount('15000')).toEqual({ isValid: true, value: 15000 });
    expect(validateAmount(' 15000 ')).toEqual({ isValid: true, value: 15000 });
  });

  test('validateAmount accepts thousands-separated input like 5.000', () => {
    expect(validateAmount('5.000')).toEqual({ isValid: true, value: 5000 });
    expect(validateAmount('1.000.000')).toEqual({ isValid: true, value: 1000000 });
  });

  test('validateCustomCategory accepts valid custom names', () => {
    const existing: readonly string[] = ['gaji pokok', 'freelance', 'kebutuhan', 'self-reward'];
    expect(validateCustomCategory('Hadiah ulang tahun', existing)).toEqual({ isValid: true, value: 'Hadiah ulang tahun' });
    expect(validateCustomCategory('Toko ABC', existing)).toEqual({ isValid: true, value: 'Toko ABC' });
  });

  test('validateCustomCategory rejects empty name', () => {
    expect(validateCustomCategory('', [])).toEqual({
      isValid: false,
      value: '',
      error: 'Nama kategori wajib diisi',
    });
  });

  test('validateCustomCategory rejects name longer than 30 characters', () => {
    expect(validateCustomCategory('Nama kategori yang terlalu panjang sekali', [])).toEqual({
      isValid: false,
      value: '',
      error: 'Nama kategori maksimal 30 karakter',
    });
  });

  test('validateCustomCategory rejects duplicate (case sensitive)', () => {
    const existing: readonly string[] = ['Gaji Pokok', 'freelance'];
    expect(validateCustomCategory('Gaji Pokok', existing)).toEqual({
      isValid: false,
      value: '',
      error: 'Kategori sudah ada',
    });
    expect(validateCustomCategory('freelance', existing)).toEqual({
      isValid: false,
      value: '',
      error: 'Kategori sudah ada',
    });
    // Case different → not duplicate (case sensitive)
    expect(validateCustomCategory('gaji pokok', existing)).toEqual({ isValid: true, value: 'gaji pokok' });
  });

  test('validateCustomCategory rejects forbidden characters', () => {
    const existing: readonly string[] = [];
    expect(validateCustomCategory('a|b', existing)).toEqual({
      isValid: false,
      value: '',
      error: 'Karakter tidak diizinkan: | , ; < > " \' newline',
    });
    expect(validateCustomCategory('a,b', existing)).toEqual({
      isValid: false,
      value: '',
      error: 'Karakter tidak diizinkan: | , ; < > " \' newline',
    });
    expect(validateCustomCategory('a"b', existing)).toEqual({
      isValid: false,
      value: '',
      error: 'Karakter tidak diizinkan: | , ; < > " \' newline',
    });
    expect(validateCustomCategory('a\nb', existing)).toEqual({
      isValid: false,
      value: '',
      error: 'Karakter tidak diizinkan: | , ; < > " \' newline',
    });
  });

  test('validateAmount rejects zero and negative values', () => {
    expect(validateAmount('0')).toEqual({
      isValid: false,
      value: 0,
      error: 'Nominal harus lebih dari 0',
    });
    expect(validateAmount('-500')).toEqual({
      isValid: false,
      value: 0,
      error: 'Nominal harus berupa angka bulat',
    });
  });

  test('validateAmount rejects decimals, letters, and empty strings', () => {
    expect(validateAmount('10.5')).toEqual({
      isValid: false,
      value: 0,
      error: 'Nominal harus berupa angka bulat',
    });
    expect(validateAmount('abc')).toEqual({
      isValid: false,
      value: 0,
      error: 'Nominal harus berupa angka bulat',
    });
    expect(validateAmount('')).toEqual({
      isValid: false,
      value: 0,
      error: 'Nominal wajib diisi',
    });
    expect(validateAmount('   ')).toEqual({
      isValid: false,
      value: 0,
      error: 'Nominal wajib diisi',
    });
  });

  test('validateAmount rejects values above MAX_SAFE_INTEGER', () => {
    expect(validateAmount('99999999999999999999')).toEqual({
      isValid: false,
      value: 0,
      error: 'Nominal terlalu besar',
    });
  });
});

describe('Date Helpers', () => {
  test('getLocalTodayDate returns YYYY-MM-DD format', () => {
    const today = getLocalTodayDate();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('isValidDateString accepts valid calendar dates', () => {
    expect(isValidDateString('2026-12-20')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true);
  });

  test('isValidDateString rejects non-existent or malformed dates', () => {
    expect(isValidDateString('2026-02-29')).toBe(false);
    expect(isValidDateString('2026-02-31')).toBe(false);
    expect(isValidDateString('2026-04-31')).toBe(false);
    expect(isValidDateString('2026-13-40')).toBe(false);
    expect(isValidDateString('invalid')).toBe(false);
  });
});

describe('Currency Helper', () => {
  test('formatIDR formats positive, zero, and negative amounts as Rupiah', () => {
    expect(formatIDR(15000)).toBe('Rp 15.000');
    expect(formatIDR(0)).toBe('Rp 0');
    expect(formatIDR(-25000)).toBe('-Rp 25.000');
  });
});

describe('Transaction Summary Helper', () => {
  test('calculates income and expense subtotals separately including mixed lainnya categories', () => {
    const transactions: Transaction[] = [
      makeTransaction({ id: 'tx-1', type: 'income', category: 'lainnya', amount: 5000 }),
      makeTransaction({ id: 'tx-2', type: 'income', category: 'gaji pokok', amount: 2000 }),
      makeTransaction({ id: 'tx-3', type: 'expense', category: 'lainnya', amount: 1500 }),
      makeTransaction({ id: 'tx-4', type: 'expense', category: 'kebutuhan', amount: 500 }),
    ];

    expect(calculateTransactionSummary(transactions)).toEqual({
      totalIncome: 7000,
      totalExpense: 2000,
      netBalance: 5000,
    });
  });

  test('returns zero totals for an empty list and negative net balance when expenses exceed income', () => {
    expect(calculateTransactionSummary([])).toEqual({
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
    });

    const transactions: Transaction[] = [
      makeTransaction({ id: 'tx-1', type: 'income', category: 'freelance', amount: 1000 }),
      makeTransaction({ id: 'tx-2', type: 'expense', category: 'tagihan', amount: 2500 }),
    ];

    expect(calculateTransactionSummary(transactions)).toEqual({
      totalIncome: 1000,
      totalExpense: 2500,
      netBalance: -1500,
    });
  });
});
