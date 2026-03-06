'use client';
import { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Edit2, X, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { RecurringTransaction } from '@/types/finance';
import { getRecurringTransactions, addRecurringTransaction, updateRecurringTransaction, deleteRecurringTransaction } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const BILL_CATEGORIES = ['Tagihan Listrik', 'Tagihan Air', 'Internet', 'HP/Provider', 'Sewa', 'Asuransi', 'Kartu Kredit', 'Lainnya'];

export default function BillReminderModal({ isOpen, onClose }: Props) {
  const [bills, setBills] = useState<RecurringTransaction[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    amount: 0,
    category: 'Tagihan Listrik',
    description: '',
    frequency: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    isActive: true,
  });

  useEffect(() => {
    if (isOpen) loadBills();
  }, [isOpen]);

  const loadBills = async () => {
    const data = await getRecurringTransactions();
    // Filter only bills (expense type recurring transactions)
    const billsData = data.filter(t => t.type === 'expense');
    setBills(billsData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const bill: RecurringTransaction = {
      ...formData,
      type: 'expense',
      startDate: new Date(formData.startDate).toISOString(),
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
    };
    
    if (editingId) {
      await updateRecurringTransaction({ ...bill, id: editingId });
    } else {
      await addRecurringTransaction(bill);
    }
    
    setFormData({
      amount: 0,
      category: 'Tagihan Listrik',
      description: '',
      frequency: 'monthly',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      isActive: true,
    });
    setIsAdding(false);
    setEditingId(null);
    loadBills();
  };

  const handleEdit = (bill: RecurringTransaction) => {
    setFormData({
      amount: bill.amount,
      category: bill.category,
      description: bill.description,
      frequency: bill.frequency,
      startDate: bill.startDate.split('T')[0],
      endDate: bill.endDate?.split('T')[0] || '',
      isActive: bill.isActive,
    });
    setEditingId(bill.id || null);
    setIsAdding(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Hapus reminder ini?')) {
      await deleteRecurringTransaction(id);
      loadBills();
    }
  };

  const toggleActive = async (bill: RecurringTransaction) => {
    await updateRecurringTransaction({ ...bill, isActive: !bill.isActive });
    loadBills();
  };

  const getNextBillDate = (bill: RecurringTransaction): Date => {
    const start = new Date(bill.startDate);
    const now = new Date();
    let next = new Date(start);
    
    while (next <= now) {
      next.setMonth(next.getMonth() + 1);
    }
    return next;
  };

  const getDaysUntilDue = (bill: RecurringTransaction): number => {
    const nextDate = getNextBillDate(bill);
    const nowDate = new Date();
    const diff = nextDate.getTime() - nowDate.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const upcomingBills = bills.filter(b => b.isActive).sort((a, b) => getDaysUntilDue(a) - getDaysUntilDue(b));
  const totalMonthly = bills.filter(b => b.isActive).reduce((acc, b) => acc + b.amount, 0);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Reminder Tagihan</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      {/* Summary */}
      <div className="px-6 py-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-b border-border/50">
        <p className="text-zinc-400 text-xs font-medium uppercase tracking-wider">Total Tagihan Bulanan</p>
        <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalMonthly)}</p>
        <p className="text-zinc-500 text-xs mt-1">{upcomingBills.length} tagihan aktif</p>
      </div>

      {/* Upcoming Bills */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {bills.length === 0 && !isAdding && (
          <div className="text-center py-10">
            <Bell size={48} className="mx-auto text-zinc-700 mb-4" />
            <p className="text-zinc-500">Belum ada reminder tagihan</p>
          </div>
        )}

        {upcomingBills.map((bill) => {
          const daysUntil = getDaysUntilDue(bill);
          const nextDate = getNextBillDate(bill);
          const isUrgent = daysUntil <= 3;
          
          return (
            <div key={bill.id} className={`bg-card rounded-xl border p-4 ${isUrgent ? 'border-red-500/50' : 'border-border'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isUrgent ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                    <Bell size={18} />
                  </div>
                  <div>
                    <p className="text-white font-medium">{bill.category}</p>
                    <p className="text-zinc-500 text-xs">
                      Jatuh tempo: {nextDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">{formatCurrency(bill.amount)}</p>
                  <p className={`text-xs ${isUrgent ? 'text-red-500' : 'text-zinc-500'}`}>
                    {daysUntil === 0 ? 'Hari ini!' : daysUntil === 1 ? 'Besok' : `${daysUntil} hari lagi`}
                  </p>
                </div>
              </div>
              
              {bill.description && (
                <p className="text-zinc-500 text-xs mt-2">{bill.description}</p>
              )}

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                <button 
                  onClick={() => toggleActive(bill)}
                  className={`flex items-center gap-1 text-xs ${bill.isActive ? 'text-green-500' : 'text-zinc-500'}`}
                >
                  {bill.isActive ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                  {bill.isActive ? 'Aktif' : 'Nonaktif'}
                </button>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(bill)} className="text-zinc-500 hover:text-primary">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => bill.id && handleDelete(bill.id)} className="text-zinc-500 hover:text-red-500">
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
            <div>
              <label className="text-zinc-400 text-xs font-medium">Jenis Tagihan</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
              >
                {BILL_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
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

            <div>
              <label className="text-zinc-400 text-xs font-medium">Catatan</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                placeholder="Contoh: No. pelanggan: 123456"
              />
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Tanggal Mulai</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                required
              />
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
            <Plus size={20} /> Tambah Reminder
          </button>
        </div>
      )}
    </div>
  );
}

