export type TransactionType = 'income' | 'expense';

export const INCOME_CATEGORIES = ['gaji pokok', 'freelance', 'orang tua', 'lainnya'] as const;
export const EXPENSE_CATEGORIES = ['kebutuhan', 'self-reward', 'tagihan', 'lainnya'] as const;

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type Category = IncomeCategory | ExpenseCategory;

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  note: string | null;
  date: string; // YYYY-MM-DD
  created_at: number;
  updated_at: number;
  owner_id: string | null;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
}
