import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Transaction, RecurringTransaction, Account, Card, Category, Budget } from '../types';

// Schema do banco de dados
interface FinanceDBSchema extends DBSchema {
  transactions: {
    key: string;
    value: Transaction;
    indexes: {
      'by-date': string;
      'by-category': string;
      'by-type': 'income' | 'expense';
      'by-account': string;
    };
  };
  recurringTransactions: {
    key: string;
    value: RecurringTransaction;
    indexes: {
      'by-type': 'income' | 'expense';
      'by-active': 'true' | 'false';
    };
  };
  accounts: {
    key: string;
    value: Account;
    indexes: {
      'by-type': string;
    };
  };
  cards: {
    key: string;
    value: Card;
    indexes: {
      'by-type': 'credit' | 'debit';
      'by-account': string;
    };
  };
  categories: {
    key: string;
    value: Category;
    indexes: {
      'by-type': 'income' | 'expense';
    };
  };
  budgets: {
    key: string;
    value: Budget;
    indexes: {
      'by-category': string;
      'by-month': string;
    };
  };
  metadata: {
    key: string;
    value: {
      key: string;
      value: string | number | boolean;
      updatedAt: string;
    };
  };
}

const DB_NAME = 'FinanceAppDB';
const DB_VERSION = 1;

class FinanceDatabase {
  private db: IDBPDatabase<FinanceDBSchema> | null = null;
  private initPromise: Promise<void> | null = null;

  async init(): Promise<void> {
    if (this.db) return;
    
    if (this.initPromise) {
      await this.initPromise;
      return;
    }

    this.initPromise = this.initializeDB();
    await this.initPromise;
  }

  private async initializeDB(): Promise<void> {
    this.db = await openDB<FinanceDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Tabela de Transações
        if (!db.objectStoreNames.contains('transactions')) {
          const transactionStore = db.createObjectStore('transactions', { keyPath: 'id' });
          transactionStore.createIndex('by-date', 'date');
          transactionStore.createIndex('by-category', 'category');
          transactionStore.createIndex('by-type', 'type');
          transactionStore.createIndex('by-account', 'accountId');
        }

        // Tabela de Transações Recorrentes
        if (!db.objectStoreNames.contains('recurringTransactions')) {
          const recurringStore = db.createObjectStore('recurringTransactions', { keyPath: 'id' });
          recurringStore.createIndex('by-type', 'type');
          recurringStore.createIndex('by-active', 'active');
        }

        // Tabela de Contas
        if (!db.objectStoreNames.contains('accounts')) {
          const accountStore = db.createObjectStore('accounts', { keyPath: 'id' });
          accountStore.createIndex('by-type', 'type');
        }

        // Tabela de Cartões
        if (!db.objectStoreNames.contains('cards')) {
          const cardStore = db.createObjectStore('cards', { keyPath: 'id' });
          cardStore.createIndex('by-type', 'type');
          cardStore.createIndex('by-account', 'accountId');
        }

        // Tabela de Categorias
        if (!db.objectStoreNames.contains('categories')) {
          const categoryStore = db.createObjectStore('categories', { keyPath: 'id' });
          categoryStore.createIndex('by-type', 'type');
        }

        // Tabela de Orçamentos
        if (!db.objectStoreNames.contains('budgets')) {
          const budgetStore = db.createObjectStore('budgets', { keyPath: 'id' });
          budgetStore.createIndex('by-category', 'categoryId');
          budgetStore.createIndex('by-month', 'month');
        }

        // Tabela de Metadados
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata', { keyPath: 'key' });
        }
      },
    });

    console.log('📦 FinanceApp Database initialized successfully!');
  }

  private async ensureDB(): Promise<IDBPDatabase<FinanceDBSchema>> {
    if (!this.db) {
      await this.init();
    }
    return this.db!;
  }

  // ==================== TRANSACTIONS ====================
  async getAllTransactions(): Promise<Transaction[]> {
    const db = await this.ensureDB();
    return db.getAll('transactions');
  }

  async getTransactionsByDateRange(startDate: string, endDate: string): Promise<Transaction[]> {
    const db = await this.ensureDB();
    const all = await db.getAllFromIndex('transactions', 'by-date');
    return all.filter(t => t.date >= startDate && t.date <= endDate);
  }

  async getTransactionsByMonth(year: number, month: number): Promise<Transaction[]> {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
    return this.getTransactionsByDateRange(startDate, endDate);
  }

  async getTransactionsByCategory(category: string): Promise<Transaction[]> {
    const db = await this.ensureDB();
    return db.getAllFromIndex('transactions', 'by-category', category);
  }

  async getTransactionsByType(type: 'income' | 'expense'): Promise<Transaction[]> {
    const db = await this.ensureDB();
    return db.getAllFromIndex('transactions', 'by-type', type);
  }

  async addTransaction(transaction: Transaction): Promise<string> {
    const db = await this.ensureDB();
    await db.add('transactions', transaction);
    await this.updateMetadata('lastTransactionUpdate');
    return transaction.id;
  }

  async updateTransaction(transaction: Transaction): Promise<void> {
    const db = await this.ensureDB();
    await db.put('transactions', transaction);
    await this.updateMetadata('lastTransactionUpdate');
  }

  async deleteTransaction(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('transactions', id);
    await this.updateMetadata('lastTransactionUpdate');
  }

  async bulkAddTransactions(transactions: Transaction[]): Promise<void> {
    const db = await this.ensureDB();
    const tx = db.transaction('transactions', 'readwrite');
    await Promise.all([
      ...transactions.map(t => tx.store.add(t)),
      tx.done
    ]);
    await this.updateMetadata('lastTransactionUpdate');
  }

  // ==================== RECURRING TRANSACTIONS ====================
  async getAllRecurringTransactions(): Promise<RecurringTransaction[]> {
    const db = await this.ensureDB();
    return db.getAll('recurringTransactions');
  }

  async getActiveRecurringTransactions(): Promise<RecurringTransaction[]> {
    const all = await this.getAllRecurringTransactions();
    return all.filter(rt => rt.isActive);
  }

  async addRecurringTransaction(transaction: RecurringTransaction): Promise<string> {
    const db = await this.ensureDB();
    await db.add('recurringTransactions', transaction);
    return transaction.id;
  }

  async updateRecurringTransaction(transaction: RecurringTransaction): Promise<void> {
    const db = await this.ensureDB();
    await db.put('recurringTransactions', transaction);
  }

  async deleteRecurringTransaction(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('recurringTransactions', id);
  }

  // ==================== ACCOUNTS ====================
  async getAllAccounts(): Promise<Account[]> {
    const db = await this.ensureDB();
    return db.getAll('accounts');
  }

  async getAccountById(id: string): Promise<Account | undefined> {
    const db = await this.ensureDB();
    return db.get('accounts', id);
  }

  async addAccount(account: Account): Promise<string> {
    const db = await this.ensureDB();
    await db.add('accounts', account);
    return account.id;
  }

  async updateAccount(account: Account): Promise<void> {
    const db = await this.ensureDB();
    await db.put('accounts', account);
  }

  async deleteAccount(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('accounts', id);
  }

  async updateAccountBalance(id: string, amount: number): Promise<void> {
    const account = await this.getAccountById(id);
    if (account) {
      account.balance += amount;
      await this.updateAccount(account);
    }
  }

  // ==================== CARDS ====================
  async getAllCards(): Promise<Card[]> {
    const db = await this.ensureDB();
    return db.getAll('cards');
  }

  async getCardById(id: string): Promise<Card | undefined> {
    const db = await this.ensureDB();
    return db.get('cards', id);
  }

  async addCard(card: Card): Promise<string> {
    const db = await this.ensureDB();
    await db.add('cards', card);
    return card.id;
  }

  async updateCard(card: Card): Promise<void> {
    const db = await this.ensureDB();
    await db.put('cards', card);
  }

  async deleteCard(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('cards', id);
  }

  // ==================== CATEGORIES ====================
  async getAllCategories(): Promise<Category[]> {
    const db = await this.ensureDB();
    return db.getAll('categories');
  }

  async getCategoriesByType(type: 'income' | 'expense'): Promise<Category[]> {
    const db = await this.ensureDB();
    return db.getAllFromIndex('categories', 'by-type', type);
  }

  async addCategory(category: Category): Promise<string> {
    const db = await this.ensureDB();
    await db.add('categories', category);
    return category.id;
  }

  async updateCategory(category: Category): Promise<void> {
    const db = await this.ensureDB();
    await db.put('categories', category);
  }

  async deleteCategory(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('categories', id);
  }

  // ==================== BUDGETS ====================
  async getAllBudgets(): Promise<Budget[]> {
    const db = await this.ensureDB();
    return db.getAll('budgets');
  }

  async getBudgetsByMonth(month: string): Promise<Budget[]> {
    const db = await this.ensureDB();
    return db.getAllFromIndex('budgets', 'by-month', month);
  }

  async addBudget(budget: Budget): Promise<string> {
    const db = await this.ensureDB();
    await db.add('budgets', budget);
    return budget.id;
  }

  async updateBudget(budget: Budget): Promise<void> {
    const db = await this.ensureDB();
    await db.put('budgets', budget);
  }

  async deleteBudget(id: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete('budgets', id);
  }

  // ==================== METADATA ====================
  private async updateMetadata(key: string): Promise<void> {
    const db = await this.ensureDB();
    await db.put('metadata', {
      key,
      value: Date.now(),
      updatedAt: new Date().toISOString()
    });
  }

  async getMetadata(key: string): Promise<string | number | boolean | undefined> {
    const db = await this.ensureDB();
    const meta = await db.get('metadata', key);
    return meta?.value;
  }

  // ==================== BACKUP & RESTORE ====================
  async exportAllData(): Promise<{
    transactions: Transaction[];
    recurringTransactions: RecurringTransaction[];
    accounts: Account[];
    cards: Card[];
    categories: Category[];
    budgets: Budget[];
    exportedAt: string;
    version: number;
  }> {
    const [transactions, recurringTransactions, accounts, cards, categories, budgets] = await Promise.all([
      this.getAllTransactions(),
      this.getAllRecurringTransactions(),
      this.getAllAccounts(),
      this.getAllCards(),
      this.getAllCategories(),
      this.getAllBudgets()
    ]);

    return {
      transactions,
      recurringTransactions,
      accounts,
      cards,
      categories,
      budgets,
      exportedAt: new Date().toISOString(),
      version: DB_VERSION
    };
  }

  async importAllData(data: {
    transactions: Transaction[];
    recurringTransactions: RecurringTransaction[];
    accounts: Account[];
    cards: Card[];
    categories: Category[];
    budgets: Budget[];
  }): Promise<void> {
    const db = await this.ensureDB();

    // Limpar todas as tabelas
    await Promise.all([
      db.clear('transactions'),
      db.clear('recurringTransactions'),
      db.clear('accounts'),
      db.clear('cards'),
      db.clear('categories'),
      db.clear('budgets')
    ]);

    // Inserir novos dados
    const txTransactions = db.transaction('transactions', 'readwrite');
    const txRecurring = db.transaction('recurringTransactions', 'readwrite');
    const txAccounts = db.transaction('accounts', 'readwrite');
    const txCards = db.transaction('cards', 'readwrite');
    const txCategories = db.transaction('categories', 'readwrite');
    const txBudgets = db.transaction('budgets', 'readwrite');

    await Promise.all([
      ...data.transactions.map(t => txTransactions.store.add(t)),
      txTransactions.done,
      ...data.recurringTransactions.map(t => txRecurring.store.add(t)),
      txRecurring.done,
      ...data.accounts.map(a => txAccounts.store.add(a)),
      txAccounts.done,
      ...data.cards.map(c => txCards.store.add(c)),
      txCards.done,
      ...data.categories.map(c => txCategories.store.add(c)),
      txCategories.done,
      ...data.budgets.map(b => txBudgets.store.add(b)),
      txBudgets.done
    ]);

    await this.updateMetadata('lastImport');
  }

  async clearAllData(): Promise<void> {
    const db = await this.ensureDB();
    await Promise.all([
      db.clear('transactions'),
      db.clear('recurringTransactions'),
      db.clear('accounts'),
      db.clear('cards'),
      db.clear('categories'),
      db.clear('budgets'),
      db.clear('metadata')
    ]);
  }

  // ==================== STATISTICS ====================
  async getTransactionStats(): Promise<{
    totalTransactions: number;
    totalIncome: number;
    totalExpenses: number;
    balance: number;
    transactionsByMonth: { [key: string]: { income: number; expense: number } };
  }> {
    const transactions = await this.getAllTransactions();
    
    const stats = {
      totalTransactions: transactions.length,
      totalIncome: 0,
      totalExpenses: 0,
      balance: 0,
      transactionsByMonth: {} as { [key: string]: { income: number; expense: number } }
    };

    transactions.forEach(t => {
      const monthKey = t.date.substring(0, 7);
      
      if (!stats.transactionsByMonth[monthKey]) {
        stats.transactionsByMonth[monthKey] = { income: 0, expense: 0 };
      }

      if (t.type === 'income') {
        stats.totalIncome += t.amount;
        stats.transactionsByMonth[monthKey].income += t.amount;
      } else {
        stats.totalExpenses += t.amount;
        stats.transactionsByMonth[monthKey].expense += t.amount;
      }
    });

    stats.balance = stats.totalIncome - stats.totalExpenses;

    return stats;
  }

  async getDatabaseInfo(): Promise<{
    name: string;
    version: number;
    tables: { name: string; count: number }[];
    totalRecords: number;
    lastUpdate: string | undefined;
  }> {
    const [transactions, recurringTransactions, accounts, cards, categories, budgets] = await Promise.all([
      this.getAllTransactions(),
      this.getAllRecurringTransactions(),
      this.getAllAccounts(),
      this.getAllCards(),
      this.getAllCategories(),
      this.getAllBudgets()
    ]);

    const lastUpdate = await this.getMetadata('lastTransactionUpdate');

    const tables = [
      { name: 'transactions', count: transactions.length },
      { name: 'recurringTransactions', count: recurringTransactions.length },
      { name: 'accounts', count: accounts.length },
      { name: 'cards', count: cards.length },
      { name: 'categories', count: categories.length },
      { name: 'budgets', count: budgets.length }
    ];

    return {
      name: DB_NAME,
      version: DB_VERSION,
      tables,
      totalRecords: tables.reduce((sum, t) => sum + t.count, 0),
      lastUpdate: lastUpdate ? new Date(lastUpdate as number).toISOString() : undefined
    };
  }
}

// Singleton instance
export const financeDB = new FinanceDatabase();
export default financeDB;
