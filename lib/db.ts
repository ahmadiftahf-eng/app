import { openDB, DBSchema } from 'idb';
import { Transaction, WishlistItem, Wallet, Investment, Debt, RecurringTransaction, Category } from '@/types/finance';

interface FinanceDB extends DBSchema {
  transactions: {
    key: number;
    value: Transaction;
    indexes: { 'by-date': string };
  };
  wishlists: {
    key: number;
    value: WishlistItem;
  };
  wallets: {
    key: number;
    value: Wallet;
  };
  investments: {
    key: number;
    value: Investment;
  };
  debts: {
    key: number;
    value: Debt;
  };
  recurring: {
    key: number;
    value: RecurringTransaction;
  };
  categories: {
    key: number;
    value: Category;
  };
}

const DB_NAME = 'finance-tracker-sann404';

export const initDB = async () => {
  return openDB<FinanceDB>(DB_NAME, 7, { 
    upgrade(db, oldVersion) {
      // Versi 1: Transactions
      if (oldVersion < 1) {
        if (!db.objectStoreNames.contains('transactions')) {
          const store = db.createObjectStore('transactions', { keyPath: 'id', autoIncrement: true });
          store.createIndex('by-date', 'date');
        }
      }
      // Versi 2: Wishlists
      if (oldVersion < 2) {
        if (!db.objectStoreNames.contains('wishlists')) {
          db.createObjectStore('wishlists', { keyPath: 'id', autoIncrement: true });
        }
      }
      // Versi 3: Wallets (Multi-Wallet)
      if (oldVersion < 3) {
        if (!db.objectStoreNames.contains('wallets')) {
          db.createObjectStore('wallets', { keyPath: 'id', autoIncrement: true });
          // Create default wallet
          const defaultWallet: Wallet = {
            name: 'Dompet Utama',
            type: 'cash',
            balance: 0,
            color: '#D9F154',
            icon: 'wallet',
            createdAt: new Date().toISOString(),
            isDefault: true
          };
          db.add('wallets', defaultWallet);
        }
      }
      // Versi 4: Investments
      if (oldVersion < 4) {
        if (!db.objectStoreNames.contains('investments')) {
          db.createObjectStore('investments', { keyPath: 'id', autoIncrement: true });
        }
      }
      // Versi 5: Debts
      if (oldVersion < 5) {
        if (!db.objectStoreNames.contains('debts')) {
          db.createObjectStore('debts', { keyPath: 'id', autoIncrement: true });
        }
      }
      // Versi 6: Recurring Transactions
      if (oldVersion < 6) {
        if (!db.objectStoreNames.contains('recurring')) {
          db.createObjectStore('recurring', { keyPath: 'id', autoIncrement: true });
        }
      }
      // Versi 7: Categories
      if (oldVersion < 7) {
        if (!db.objectStoreNames.contains('categories')) {
          db.createObjectStore('categories', { keyPath: 'id', autoIncrement: true });
          // Add default categories
          const defaultCategories: Category[] = [
            { name: 'Makanan', type: 'expense', icon: 'coffee', color: '#F59E0B', isDefault: true },
            { name: 'Transport', type: 'expense', icon: 'car', color: '#3B82F6', isDefault: true },
            { name: 'Belanja', type: 'expense', icon: 'shopping-bag', color: '#8B5CF6', isDefault: true },
            { name: 'Sewa', type: 'expense', icon: 'home', color: '#10B981', isDefault: true },
            { name: 'Tagihan', type: 'expense', icon: 'zap', color: '#EF4444', isDefault: true },
            { name: 'Gaji', type: 'income', icon: 'briefcase', color: '#22C55E', isDefault: true },
            { name: 'Investasi', type: 'income', icon: 'trending-up', color: '#06B6D4', isDefault: true },
            { name: 'Lainnya', type: 'expense', icon: 'more-horizontal', color: '#6B7280', isDefault: true },
          ];
          defaultCategories.forEach(cat => db.add('categories', cat));
        }
      }
    },
  });
};

// ================ TRANSACTIONS ================
export const addTransaction = async (tx: Transaction) => {
  const db = await initDB();
  return db.add('transactions', tx);
};
export const getTransactions = async () => {
  const db = await initDB();
  return db.getAllFromIndex('transactions', 'by-date');
};
export const deleteTransaction = async (id: number) => {
  const db = await initDB();
  return db.delete('transactions', id);
};

// ================ WISHLISTS ================
export const getWishlists = async () => {
  const db = await initDB();
  return db.getAll('wishlists');
};
export const addWishlist = async (item: WishlistItem) => {
  const db = await initDB();
  return db.add('wishlists', item);
};
export const updateWishlist = async (item: WishlistItem) => {
  const db = await initDB();
  return db.put('wishlists', item);
};
export const deleteWishlist = async (id: number) => {
  const db = await initDB();
  return db.delete('wishlists', id);
};

// ================ WALLETS ================
export const getWallets = async () => {
  const db = await initDB();
  return db.getAll('wallets');
};
export const addWallet = async (wallet: Wallet) => {
  const db = await initDB();
  return db.add('wallets', wallet);
};
export const updateWallet = async (wallet: Wallet) => {
  const db = await initDB();
  return db.put('wallets', wallet);
};
export const deleteWallet = async (id: number) => {
  const db = await initDB();
  return db.delete('wallets', id);
};

// ================ INVESTMENTS ================
export const getInvestments = async () => {
  const db = await initDB();
  return db.getAll('investments');
};
export const addInvestment = async (investment: Investment) => {
  const db = await initDB();
  return db.add('investments', investment);
};
export const updateInvestment = async (investment: Investment) => {
  const db = await initDB();
  return db.put('investments', investment);
};
export const deleteInvestment = async (id: number) => {
  const db = await initDB();
  return db.delete('investments', id);
};

// ================ DEBTS ================
export const getDebts = async () => {
  const db = await initDB();
  return db.getAll('debts');
};
export const addDebt = async (debt: Debt) => {
  const db = await initDB();
  return db.add('debts', debt);
};
export const updateDebt = async (debt: Debt) => {
  const db = await initDB();
  return db.put('debts', debt);
};
export const deleteDebt = async (id: number) => {
  const db = await initDB();
  return db.delete('debts', id);
};

// ================ RECURRING TRANSACTIONS ================
export const getRecurringTransactions = async () => {
  const db = await initDB();
  return db.getAll('recurring');
};
export const addRecurringTransaction = async (recurring: RecurringTransaction) => {
  const db = await initDB();
  return db.add('recurring', recurring);
};
export const updateRecurringTransaction = async (recurring: RecurringTransaction) => {
  const db = await initDB();
  return db.put('recurring', recurring);
};
export const deleteRecurringTransaction = async (id: number) => {
  const db = await initDB();
  return db.delete('recurring', id);
};

// ================ CATEGORIES ================
export const getCategories = async () => {
  const db = await initDB();
  return db.getAll('categories');
};
export const addCategory = async (category: Category) => {
  const db = await initDB();
  return db.add('categories', category);
};
export const updateCategory = async (category: Category) => {
  const db = await initDB();
  return db.put('categories', category);
};
export const deleteCategory = async (id: number) => {
  const db = await initDB();
  return db.delete('categories', id);
};

