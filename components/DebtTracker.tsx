'use client';
import { useState, useEffect } from 'react';
import { HandCoins, Plus, Trash2, Edit2, X, ArrowUpCircle, ArrowDownCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { Debt } from '@/types/finance';
import { getDebts, addDebt, updateDebt, deleteDebt } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function DebtTracker({ isOpen, onClose }: Props) {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showPayForm, setShowPayForm] = useState<number | null>(null);
  const [payAmount, setPayAmount] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'hutang' as 'hutang' | 'piutang',
    totalAmount: 0,
    dueDate: '',
    creditor: '',
    notes: '',
  });

  useEffect(() => {
    if (isOpen) loadDebts();
  }, [isOpen]);

  const loadDebts = async () => {
    const data = await getDebts();
    setDebts(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const debt: Debt = {
      ...formData,
      paidAmount: 0,
      dueDate: new Date(formData.dueDate).toISOString(),
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    
    if (editingId) {
      const existing = debts.find(d => d.id === editingId);
      await updateDebt({ ...debt, id: editingId, paidAmount: existing?.paidAmount || 0 });
    } else {
      await addDebt(debt);
    }
    
    setFormData({ name: '', type: 'hutang', totalAmount: 0, dueDate: '', creditor: '', notes: '' });
    setIsAdding(false);
    setEditingId(null);
    loadDebts();
  };

  const handleEdit = (debt: Debt) => {
    setFormData({
      name: debt.name,
      type: debt.type,
      totalAmount: debt.totalAmount,
      dueDate: debt.dueDate.split('T')[0],
      creditor: debt.creditor || '',
      notes: debt.notes || '',
    });
    setEditingId(debt.id || null);
    setIsAdding(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Hapus data ini?')) {
      await deleteDebt(id);
      loadDebts();
    }
  };

  const handlePay = async (debt: Debt) => {
    const amount = Number(payAmount);
    if (amount <= 0 || amount > (debt.totalAmount - debt.paidAmount)) return;

    const newPaidAmount = debt.paidAmount + amount;
    await updateDebt({
      ...debt,
      paidAmount: newPaidAmount,
      isCompleted: newPaidAmount >= debt.totalAmount,
    });
    setPayAmount('');
    setShowPayForm(null);
    loadDebts();
  };

  const debtsOwed = debts.filter(d => d.type === 'hutang' && !d.isCompleted); // Hutang yang harus dibayar
  const debtsReceivable = debts.filter(d => d.type === 'piutang' && !d.isCompleted); // Piutang yang harus ditagih
  const totalHutang = debtsOwed.reduce((acc, d) => acc + (d.totalAmount - d.paidAmount), 0);
  const totalPiutang = debtsReceivable.reduce((acc, d) => acc + (d.totalAmount - d.paidAmount), 0);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Hutang & Piutang</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      {/* Summary */}
      <div className="px-6 py-4 bg-gradient-to-r from-red-500/10 to-green-500/10 border-b border-border/50">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-zinc-400 text-xs flex items-center gap-1">
              <ArrowUpCircle size={12} className="text-red-500" /> Hutang
            </p>
            <p className="text-lg font-bold text-red-400 mt-1">{formatCurrency(totalHutang)}</p>
          </div>
          <div>
            <p className="text-zinc-400 text-xs flex items-center gap-1">
              <ArrowDownCircle size={12} className="text-green-500" /> Piutang
            </p>
            <p className="text-lg font-bold text-green-400 mt-1">{formatCurrency(totalPiutang)}</p>
          </div>
        </div>
      </div>

      {/* Debt List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {debts.length === 0 && !isAdding && (
          <div className="text-center py-10">
            <HandCoins size={48} className="mx-auto text-zinc-700 mb-4" />
            <p className="text-zinc-500">Belum ada hutang/piutang</p>
          </div>
        )}

        {debts.map((debt) => {
          const remaining = debt.totalAmount - debt.paidAmount;
          const progress = (debt.paidAmount / debt.totalAmount) * 100;
          const isOverdue = new Date(debt.dueDate) < new Date() && !debt.isCompleted;
          
          return (
            <div key={debt.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {debt.type === 'hutang' ? (
                    <ArrowUpCircle size={20} className="text-red-500" />
                  ) : (
                    <ArrowDownCircle size={20} className="text-green-500" />
                  )}
                  <div>
                    <p className="text-white font-medium">{debt.name}</p>
                    <p className="text-zinc-500 text-xs">{debt.creditor || '-'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(debt)} className="text-zinc-500 hover:text-primary">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => debt.id && handleDelete(debt.id)} className="text-zinc-500 hover:text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Progress */}
              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-zinc-500">{formatCurrency(debt.paidAmount)} lunas</span>
                  <span className="text-zinc-400">{formatCurrency(remaining)} tersisa</span>
                </div>
                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${debt.isCompleted ? 'bg-green-500' : 'bg-primary'}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Due Date */}
              <div className="flex items-center justify-between">
                <p className={`text-xs ${isOverdue ? 'text-red-500' : 'text-zinc-500'}`}>
                  {isOverdue && <AlertCircle size={12} className="inline mr-1" />}
                  Jatuh tempo: {new Date(debt.dueDate).toLocaleDateString('id-ID')}
                </p>
                {!debt.isCompleted && (
                  <button 
                    onClick={() => setShowPayForm(debt.id || null)}
                    className="text-xs bg-primary/20 text-primary px-3 py-1 rounded-full hover:bg-primary/30"
                  >
                    Bayar
                  </button>
                )}
              </div>

              {/* Pay Form */}
              {showPayForm === debt.id && (
                <div className="mt-3 pt-3 border-t border-border flex gap-2">
                  <input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="Jumlah"
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-white text-sm"
                    max={remaining}
                  />
                  <button 
                    onClick={() => handlePay(debt)}
                    className="bg-primary text-black px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    Bayar
                  </button>
                  <button 
                    onClick={() => { setShowPayForm(null); setPayAmount(''); }}
                    className="bg-zinc-800 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    X
                  </button>
                </div>
              )}

              {debt.isCompleted && (
                <div className="mt-2 flex items-center gap-1 text-green-500 text-xs">
                  <CheckCircle size={12} /> Lunas
                </div>
              )}
            </div>
          );
        })}

        {/* Add Form */}
        {isAdding && (
          <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-primary/30 p-4 space-y-4">
            <div>
              <label className="text-zinc-400 text-xs font-medium">Jenis</label>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'hutang' })}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-all ${
                    formData.type === 'hutang' ? 'bg-red-500/20 border-red-500 text-red-400' : 'border-border text-zinc-400'
                  }`}
                >
                  Hutang
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'piutang' })}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-all ${
                    formData.type === 'piutang' ? 'bg-green-500/20 border-green-500 text-green-400' : 'border-border text-zinc-400'
                  }`}
                >
                  Piutang
                </button>
              </div>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Nama</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                placeholder="Contoh: Pinjaman Bank BCA"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-400 text-xs font-medium">Jumlah</label>
                <input
                  type="number"
                  value={formData.totalAmount}
                  onChange={(e) => setFormData({ ...formData, totalAmount: Number(e.target.value) })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-zinc-400 text-xs font-medium">Jatuh Tempo</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Pemberi Pinjaman / Penerima</label>
              <input
                type="text"
                value={formData.creditor}
                onChange={(e) => setFormData({ ...formData, creditor: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                placeholder="Nama pihak terkait"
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
            <Plus size={20} /> Tambah Hutang/Piutang
          </button>
        </div>
      )}
    </div>
  );
}

