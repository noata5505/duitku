import { Transaction } from '../../../types/transaction';

export function escapeCsvField(field: string | number | null | undefined): string {
  if (field === null || field === undefined) {
    return '';
  }
  let str = String(field);

  // Formula injection neutralization: prevent spreadsheet macro execution
  const dangerousPrefixes = ['=', '+', '-', '@', '\t', '\r', '\n', '＝', '＋', '－', '＠'];
  if (dangerousPrefixes.some(prefix => str.startsWith(prefix))) {
    str = "'" + str;
  }

  // RFC 4180 escaping: quote if containing comma, double quote, carriage return, or newline
  const needsQuoting = str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r');
  if (needsQuoting) {
    str = '"' + str.replace(/"/g, '""') + '"';
  }

  return str;
}

export function formatTransactionsCsv(transactions: Transaction[]): string {
  const header = 'tanggal,tipe,kategori,nominal,catatan';
  if (!transactions || transactions.length === 0) {
    return header;
  }

  const rows = transactions.map(t => {
    const tanggal = escapeCsvField(t.date);
    const tipe = escapeCsvField(t.type);
    const kategori = escapeCsvField(t.category);
    const nominal = escapeCsvField(String(t.amount));
    const catatan = escapeCsvField(t.note ?? '');
    return `${tanggal},${tipe},${kategori},${nominal},${catatan}`;
  });

  return [header, ...rows].join('\r\n');
}
