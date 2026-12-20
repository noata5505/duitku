import { useLocalSearchParams } from 'expo-router';
import { AddTransactionScreen } from '@/features/transactions/screens/AddTransactionScreen';

export default function EditTransactionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AddTransactionScreen transactionId={id} />;
}
