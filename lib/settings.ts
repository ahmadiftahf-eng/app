// Define BillReminder interface locally
export interface BillReminder {
  id?: number;
  amount: number;
  category: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  isActive: boolean;
}

export interface BudgetCategory {
  category: string;
  limit: number;
}

export interface AppSettings {
  budgets: BudgetCategory[];
  bills: BillReminder[];
  theme: 'dark' | 'light';
  currency: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  budgets: [],
  bills: [],
  theme: 'dark',
  currency: 'IDR'
};

export const getSettings = (): AppSettings => {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  
  const stored = localStorage.getItem('app-settings');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
  return DEFAULT_SETTINGS;
};

export const saveSettings = (settings: AppSettings) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('app-settings', JSON.stringify(settings));
};

export const getBudgets = (): BudgetCategory[] => {
  return getSettings().budgets;
};

export const saveBudgets = (budgets: BudgetCategory[]) => {
  const settings = getSettings();
  settings.budgets = budgets;
  saveSettings(settings);
};

export const getBills = (): BillReminder[] => {
  return getSettings().bills;
};

export const saveBills = (bills: BillReminder[]) => {
  const settings = getSettings();
  settings.bills = bills;
  saveSettings(settings);
};

