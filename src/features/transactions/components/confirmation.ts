import { Alert } from 'react-native';

export function confirmDeleteTransaction(onConfirm: () => void) {
  Alert.alert(
    'Hapus Transaksi',
    'Apakah Anda yakin ingin menghapus transaksi ini?',
    [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: onConfirm,
      },
    ],
    { cancelable: true }
  );
}
