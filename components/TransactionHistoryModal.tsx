'use client';
import { Transaction } from '@/types/finance';
import { formatCurrency, formatDate } from '@/lib/utils';
import { X, ShoppingBag, Home, Zap, Coffee, Wallet, ArrowDownLeft, ArrowUpRight, Trash2 } from 'lucide-react';
import { deleteTransaction } from '@/lib/db';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  onDelete: (id: number) => void;
}

const getIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'makanan': return <Coffee size={18} />;
    case 'belanja': return <ShoppingBag size={18} />;
    case 'sewa': return <Home size={18} />;
    case 'tagihan': return <Zap size={18} />;
    default: return <Wallet size={18} />;
  }
};

export default function TransactionHistoryModal({ isOpen, onClose, transactions, onDelete }: Props) {
  if (!isOpen) return null;

  const handleDelete = (id: number) => {
    if (confirm('Hapus transaksi ini?')) {
      onDelete(id);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-4 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Semua Riwayat Transaksi</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mb-4 border border-zinc-800">
              <Wallet size={40} className="text-zinc-700" />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Belum Ada Transaksi</h3>
            <p className="text-zinc-500 text-sm max-w-[200px] leading-relaxed">
              Tekan tombol + untuk menambahkan transaksi pertama kamu.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((t) => (
              <div 
                key={t.id} 
                className="py-3 flex items-center justify-between group bg-card rounded-xl px-4 border border-border/40 hover:border-primary/30 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border border-border ${t.type === 'income' ? 'bg-primary/10 text-primary' : 'bg-zinc-800 text-zinc-300'}`}>
                    {getIcon(t.category)}
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">{t.category}</p>
                    <p className="text-zinc-500 text-[10px] mt-0.5">{formatDate(t.date)}</p>
                    {t.description && <p className="text-zinc-600 text-[9px] mt-0.5">{t.description}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-medium text-sm ${t.type === 'income' ? 'text-primary' : 'text-white'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </p>
                  <button 
                    onClick={() => t.id && handleDelete(t.id)}
                    className="text-zinc-600 text-[10px] mt-1 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border/50">
        <button 
          onClick={onClose}
          className="w-full bg-card text-white font-medium py-3 rounded-xl border border-border hover:bg-zinc-800 transition-all"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}

