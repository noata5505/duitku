import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { Transaction, TransactionSummary, TransactionType } from '../../../types/transaction';

export class TransactionRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async create(data: {
    amount: number;
    type: TransactionType;
    category: string;
    note?: string | null;
    date: string; // YYYY-MM-DD
    owner_id?: string | null;
  }): Promise<Transaction> {
    const id = Crypto.randomUUID();
    const now = Date.now();
    const note = data.note?.trim() || null;
    const owner_id = data.owner_id ?? null;

    await this.db.runAsync(
      `INSERT INTO transactions (id, amount, type, category, note, date, created_at, updated_at, owner_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      data.amount,
      data.type,
      data.category,
      note,
      data.date,
      now,
      now,
      owner_id
    );

    return {
      id,
      amount: data.amount,
      type: data.type,
      category: data.category,
      note,
      date: data.date,
      created_at: now,
      updated_at: now,
      owner_id,
    };
  }

  async list(filters?: {
    type?: TransactionType;
    category?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<Transaction[]> {
    let query = 'SELECT * FROM transactions WHERE 1=1';
    const params: (string | number)[] = [];

    if (filters?.type) {
      query += ' AND type = ?';
      params.push(filters.type);
    }
    if (filters?.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }
    if (filters?.startDate) {
      query += ' AND date >= ?';
      params.push(filters.startDate);
    }
    if (filters?.endDate) {
      query += ' AND date <= ?';
      params.push(filters.endDate);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    if (typeof filters?.limit === 'number') {
      query += ' LIMIT ?';
      params.push(filters.limit);
    }

    const result = await this.db.getAllAsync<Transaction>(query, ...params);
    return result;
  }

  async getSummary(startDate?: string, endDate?: string): Promise<TransactionSummary> {
    let query = `
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpense
      FROM transactions
      WHERE 1=1
    `;
    const params: string[] = [];

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    const row = await this.db.getFirstAsync<{ totalIncome: number | null; totalExpense: number | null }>(query, ...params);

    const totalIncome = row?.totalIncome ?? 0;
    const totalExpense = row?.totalExpense ?? 0;
    const netBalance = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      netBalance,
    };
  }

  async delete(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM transactions WHERE id = ?', id);
  }

  async getById(id: string): Promise<Transaction | null> {
    const row = await this.db.getFirstAsync<Transaction>(
      'SELECT * FROM transactions WHERE id = ?',
      id
    );
    return row ?? null;
  }

  async updateTransaction(
    id: string,
    updates: {
      amount: number;
      category: string;
      note?: string | null;
      date: string;
    }
  ): Promise<void> {
    const now = Date.now();
    const note = updates.note?.trim() || null;

    const result = await this.db.runAsync(
      `UPDATE transactions 
       SET amount = ?, category = ?, note = ?, date = ?, updated_at = ? 
       WHERE id = ?`,
      updates.amount,
      updates.category,
      note,
      updates.date,
      now,
      id
    );

    if (result.changes === 0) {
      throw new Error(`Transaction with id ${id} not found`);
    }
  }
}
