'use client';
import { useState, useEffect } from 'react';
import { Repeat, Plus, Trash2, Edit2, X, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { RecurringTransaction } from '@/types/finance';
import { getRecurringTransactions, addRecurringTransaction, updateRecurringTransaction, deleteRecurringTransaction } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const FREQUENCIES = [
  { id: 'daily', label: 'Harian', labelEn: 'Daily' },
  { id: 'weekly', label: 'Mingguan', labelEn: 'Weekly' },
  { id: 'monthly', label: 'Bulanan', labelEn: 'Monthly' },
  { id: 'yearly', label: 'Tahunan', labelEn: 'Yearly' },
];

const CATEGORIES = ['Makanan', 'Sewa', 'Tagihan', 'Transport', 'Belanja', 'Gaji', 'Investasi', 'Lainnya'];

export default function RecurringTransactions({ isOpen, onClose }: Props) {
  const [recurringTx, setRecurringTx] = useState<RecurringTransaction[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    amount: 0,
    type: 'expense' as 'income' | 'expense',
    category: 'Makanan',
    description: '',
    frequency: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    isActive: true,
  });

  useEffect(() => {
    if (isOpen) loadData();
  }, [isOpen]);

  const loadData = async () => {
    const data = await getRecurringTransactions();
    setRecurringTx(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const recurring: RecurringTransaction = {
      ...formData,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
      walletId: undefined,
    };
    
    if (editingId) {
      await updateRecurringTransaction({ ...recurring, id: editingId });
    } else {
      await addRecurringTransaction(recurring);
    }
    
    setFormData({
      amount: 0,
      type: 'expense',
      category: 'Makanan',
      description: '',
      frequency: 'monthly',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      isActive: true,
    });
    setIsAdding(false);
    setEditingId(null);
    loadData();
  };

  const handleEdit = (item: RecurringTransaction) => {
    setFormData({
      amount: item.amount,
      type: item.type,
      category: item.category,
      description: item.description,
      frequency: item.frequency,
      startDate: item.startDate.split('T')[0],
      endDate: item.endDate?.split('T')[0] || '',
      isActive: item.isActive,
    });
    setEditingId(item.id || null);
    setIsAdding(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Hapus transaksi berulang ini?')) {
      await deleteRecurringTransaction(id);
      loadData();
    }
  };

  const toggleActive = async (item: RecurringTransaction) => {
    await updateRecurringTransaction({ ...item, isActive: !item.isActive });
    loadData();
  };

  const getNextDate = (item: RecurringTransaction): Date => {
    const start = new Date(item.startDate);
    const now = new Date();
    let next = new Date(start);
    
    while (next <= now) {
      switch (item.frequency) {
        case 'daily': next.setDate(next.getDate() + 1); break;
        case 'weekly': next.setDate(next.getDate() + 7); break;
        case 'monthly': next.setMonth(next.getMonth() + 1); break;
        case 'yearly': next.setFullYear(next.getFullYear() + 1); break;
      }
    }
    return next;
  };

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Transaksi Berulang</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      {/* Info */}
      <div className="px-6 py-3 bg-primary/10 border-b border-border/50">
        <p className="text-xs text-primary">
          Transaksi berulang akan otomatis dicatat ke riwayat pada tanggal yang ditentukan.
        </p>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {recurringTx.length === 0 && !isAdding && (
          <div className="text-center py-10">
            <Repeat size={48} className="mx-auto text-zinc-700 mb-4" />
            <p className="text-zinc-500">Belum ada transaksi berulang</p>
          </div>
        )}

        {recurringTx.map((item) => {
          const nextDate = getNextDate(item);
          const freq = FREQUENCIES.find(f => f.id === item.frequency);
          
          return (
            <div key={item.id} className={`bg-card rounded-xl border p-4 ${item.isActive ? 'border-border' : 'border-zinc-800 opacity-60'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.type === 'income' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                    <Repeat size={18} />
                  </div>
                  <div>
                    <p className="text-white font-medium">{item.category}</p>
                    <p className="text-zinc-500 text-xs">{freq?.label}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${item.type === 'income' ? 'text-green-500' : 'text-white'}`}>
                    {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                  </p>
                  <p className="text-zinc-500 text-xs flex items-center gap-1 justify-end">
                    <Calendar size={10} />
                    next: {nextDate.toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
              
              {item.description && (
                <p className="text-zinc-500 text-xs mt-2">{item.description}</p>
              )}

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                <button 
                  onClick={() => toggleActive(item)}
                  className={`flex items-center gap-1 text-xs ${item.isActive ? 'text-green-500' : 'text-zinc-500'}`}
                >
                  {item.isActive ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                  {item.isActive ? 'Aktif' : 'Nonaktif'}
                </button>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(item)} className="text-zinc-500 hover:text-primary">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => item.id && handleDelete(item.id)} className="text-zinc-500 hover:text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Form */}
        {isAdding && (
          <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-primary/30 p-4 space-y-4">
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'expense' })}
                className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  formData.type === 'expense' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'income' })}
                className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  formData.type === 'income' ? 'bg-primary text-black' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Income
              </button>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Jumlah</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-400 text-xs font-medium">Kategori</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                >
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="text-zinc-400 text-xs font-medium">Frekuensi</label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                >
                  {FREQUENCIES.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Deskripsi</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                placeholder="Opsional"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-400 text-xs font-medium">Mulai</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-zinc-400 text-xs font-medium">Berakhir (Opsional)</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-primary text-black font-medium py-3 rounded-lg">
                {editingId ? 'Simpan' : 'Tambah'}
              </button>
              <button 
                type="button" 
                onClick={() => { setIsAdding(false); setEditingId(null); }}
                className="px-4 bg-zinc-800 text-white rounded-lg"
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </div>

      {!isAdding && (
        <div className="px-6 pb-6">
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full bg-card border border-dashed border-zinc-700 text-zinc-400 py-4 rounded-xl flex items-center justify-center gap-2 hover:border-primary hover:text-primary transition-all"
          >
            <Plus size={20} /> Tambah Transaksi Berulang
          </button>
        </div>
      )}
    </div>
  );
}

