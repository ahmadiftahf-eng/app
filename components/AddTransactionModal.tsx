'use client';
import { useState } from 'react';
import { Transaction, TransactionType } from '@/types/finance';
import { X, ChevronDown } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: Transaction) => void;
}

export default function AddTransactionModal({ isOpen, onClose, onSave }: Props) {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState('Makanan');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      amount: Number(amount),
      type,
      category,
      description,
      date: new Date().toISOString(),
    });
    setAmount('');
    setDescription('');
    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-xl animate-in slide-in-from-bottom-10 duration-300">
      <div className="px-6 py-6 flex justify-between items-center">
        <h2 className="text-xl font-bold text-white">Add Transaction</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border hover:border-primary/50 transition-all">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 px-6 flex flex-col">
        {/* Switcher - Modern Design */}
        <div className="bg-card/50 p-1.5 rounded-2xl flex mb-8 border border-border">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
              type === 'expense' ? 'bg-danger text-white shadow-lg' : 'text-zinc-500 hover:text-white'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
              type === 'income' ? 'bg-success text-white shadow-lg' : 'text-zinc-500 hover:text-white'
            }`}
          >
            Income
          </button>
        </div>

        {/* Amount - Larger & Better */}
        <div className="mb-8 text-center">
          <label className="text-[10px] text-primary font-bold uppercase tracking-widest mb-3 block">Amount</label>
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-bold text-zinc-600">Rp</span>
            <input 
              type="number" 
              required
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-48 bg-transparent text-5xl font-bold text-white placeholder-zinc-800 outline-none text-center"
              placeholder="0"
            />
          </div>
        </div>

        {/* Inputs */}
        <div className="space-y-4 mb-auto">
          <div className="relative">
             <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 block px-1">Category</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-card text-white rounded-2xl p-4 outline-none appearance-none text-sm border border-border focus:border-primary/50 transition-colors"
            >
              <option>Makanan</option>
              <option>Sewa</option>
              <option>Belanja</option>
              <option>Transport</option>
              <option>Tagihan</option>
              <option>Gaji</option>
              <option>Investasi</option>
              <option>Hiburan</option>
              <option>Kesehatan</option>
            </select>
            <ChevronDown className="absolute right-4 top-10 text-zinc-500 pointer-events-none" size={16} />
          </div>

           <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 block px-1">Note</label>
              <input 
                type="text" 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-card text-white rounded-2xl p-4 outline-none text-sm border border-border placeholder-zinc-600 focus:border-primary/50 transition-colors"
                placeholder="Description..."
              />
           </div>
        </div>

        <div className="pb-8 pt-6">
          <button type="submit" className="w-full bg-gradient-to-r from-primary to-blue-600 text-white font-bold py-4 rounded-2xl hover:shadow-glow hover:scale-[1.02] active:scale-[0.98] transition-all">
            Save Transaction
          </button>
        </div>
      </form>
    </div>
  );
}

