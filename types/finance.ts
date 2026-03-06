export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id?: number;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  date: string; // ISO String
  walletId?: number; // Link to wallet
}

// --- TAMBAHAN BARU: Tipe Data Wishlist ---
export interface WishlistItem {
  id?: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  imageUrl?: string; // Menyimpan foto dalam format Base64 string
  createdAt: string;
}

// ================ FITUR BARU ================

// 1. MULTI-WALLET
export interface Wallet {
  id?: number;
  name: string;
  type: 'cash' | 'bank' | 'ewallet' | 'crypto';
  balance: number;
  color: string;
  icon: string;
  createdAt: string;
  isDefault: boolean;
}

// 2. RECURRING TRANSACTIONS (Transaksi Berulang)
export interface RecurringTransaction {
  id?: number;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  walletId?: number;
  isActive: boolean;
  lastProcessed?: string;
}

// 3. INVESTMENT TRACKER
export interface Investment {
  id?: number;
  name: string;
  type: 'stock' | 'crypto' | 'gold' | 'reksadana' | 'obligasi' | 'lainnya';
  amount: number; // Jumlah investasi awal
  currentValue: number; // Nilai saat ini
  purchaseDate: string;
  notes?: string;
  color: string;
}

// 4. DEBT TRACKER (Hutang/Pinjaman)
export interface Debt {
  id?: number;
  name: string;
  type: 'hutang' | 'piutang';
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  creditor?: string; // Nama pihak yang diberi hutang/piutang
  notes?: string;
  isCompleted: boolean;
  createdAt: string;
}

// 5. CUSTOM CATEGORIES
export interface Category {
  id?: number;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  isDefault: boolean;
}

// 6. BUDGET ALERTS
export interface BudgetAlert {
  id?: number;
  category: string;
  limit: number;
  percentage: number; // Alert when X% reached
  isEnabled: boolean;
}
