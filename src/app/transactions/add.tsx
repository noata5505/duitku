import { useLocalSearchParams } from 'expo-router';
import { AddTransactionScreen } from '@/features/transactions/screens/AddTransactionScreen';
import { TransactionType } from '@/types/transaction';

export default function AddTransactionRoute() {
  const { type } = useLocalSearchParams<{ type?: TransactionType }>();
  return <AddTransactionScreen type={type} />;
}
