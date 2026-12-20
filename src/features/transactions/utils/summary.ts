import { Transaction, TransactionSummary } from '@/types/transaction';

export function calculateTransactionSummary(
  transactions: readonly Transaction[]
): TransactionSummary {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      totalIncome += transaction.amount;
    } else {
      totalExpense += transaction.amount;
    }
  }

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
  };
}
