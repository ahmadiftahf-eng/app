'use client';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface BudgetCategory {
  category: string;
  limit: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  budgets: BudgetCategory[];
  onSaveBudgets: (budgets: BudgetCategory[]) => void;
}

const defaultCategories = ['Makanan', 'Transport', 'Belanja', 'Tagihan', 'Sewa', 'Hiburan'];

export default function CategoryBudgetModal({ isOpen, onClose, budgets, onSaveBudgets }: Props) {
  const [categoryBudgets, setCategoryBudgets] = useState<BudgetCategory[]>(budgets);

  useEffect(() => {
    if (isOpen) {
      const merged = defaultCategories.map(cat => {
        const existing = budgets.find(b => b.category === cat);
        return existing || { category: cat, limit: 0 };
      });
      setCategoryBudgets(merged);
    }
  }, [isOpen, budgets]);

  if (!isOpen) return null;

  const handleLimitChange = (category: string, value: string) => {
    const num = parseInt(value) || 0;
    setCategoryBudgets(prev => 
      prev.map(b => b.category === category ? { ...b, limit: num } : b)
    );
  };

  const handleSave = () => {
    onSaveBudgets(categoryBudgets.filter(b => b.limit > 0));
    onClose();
  };

  const totalBudget = categoryBudgets.reduce((acc, b) => acc + b.limit, 0);

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Budget per Kategori</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        <p className="text-zinc-500 text-xs mb-4">Atur batas budget bulanan untuk setiap kategori pengeluaran.</p>
        
        {categoryBudgets.map((budget) => (
          <div key={budget.category} className="bg-card p-4 rounded-xl border border-border">
            <div className="flex justify-between items-center mb-2">
              <span className="text-white font-medium text-sm">{budget.category}</span>
              <span className="text-primary text-xs font-bold">
                {budget.limit > 0 ? `Rp ${budget.limit.toLocaleString('id-ID')}` : 'Tanpa batas'}
              </span>
            </div>
            <input 
              type="number"
              value={budget.limit || ''}
              onChange={(e) => handleLimitChange(budget.category, e.target.value)}
              placeholder="Masukkan batas budget..."
              className="w-full bg-zinc-900 text-white text-sm p-3 rounded-lg outline-none border border-zinc-700 focus:border-primary transition-colors"
            />
          </div>
        ))}

        <div className="mt-6 p-4 bg-primary/10 rounded-xl border border-primary/30">
          <div className="flex justify-between items-center">
            <span className="text-white font-bold">Total Budget</span>
            <span className="text-primary font-bold text-lg">
              Rp {totalBudget.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-border/50">
        <button 
          onClick={handleSave}
          className="w-full bg-primary text-black font-semibold py-4 rounded-xl hover:bg-[#cbe63d] active:scale-[0.98] transition-all"
        >
          Simpan Budget
        </button>
      </div>
    </div>
  );
}

