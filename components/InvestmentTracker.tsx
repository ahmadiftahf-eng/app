'use client';
import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Plus, Trash2, Edit2, X, PieChart, Bitcoin, Gem, Briefcase, Shield } from 'lucide-react';
import { Investment } from '@/types/finance';
import { getInvestments, addInvestment, updateInvestment, deleteInvestment } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const INVESTMENT_TYPES = [
  { id: 'stock', label: 'Saham', icon: TrendingUp, color: '#22C55E' },
  { id: 'crypto', label: 'Crypto', icon: Bitcoin, color: '#F59E0B' },
  { id: 'gold', label: 'Emas', icon: Gem, color: '#EAB308' },
  { id: 'reksadana', label: 'Reksadana', icon: PieChart, color: '#8B5CF6' },
  { id: 'obligasi', label: 'Obligasi', icon: Shield, color: '#3B82F6' },
  { id: 'lainnya', label: 'Lainnya', icon: Briefcase, color: '#6B7280' },
];

const COLORS = ['#22C55E', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'];

export default function InvestmentTracker({ isOpen, onClose }: Props) {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'stock' as Investment['type'],
    amount: 0,
    currentValue: 0,
    purchaseDate: new Date().toISOString().split('T')[0],
    notes: '',
    color: '#22C55E',
  });

  useEffect(() => {
    if (isOpen) loadInvestments();
  }, [isOpen]);

  const loadInvestments = async () => {
    const data = await getInvestments();
    setInvestments(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const investment: Investment = {
      ...formData,
      purchaseDate: new Date(formData.purchaseDate).toISOString(),
    };
    
    if (editingId) {
      await updateInvestment({ ...investment, id: editingId });
    } else {
      await addInvestment(investment);
    }
    
    setFormData({ name: '', type: 'stock', amount: 0, currentValue: 0, purchaseDate: new Date().toISOString().split('T')[0], notes: '', color: '#22C55E' });
    setIsAdding(false);
    setEditingId(null);
    loadInvestments();
  };

  const handleEdit = (investment: Investment) => {
    setFormData({
      name: investment.name,
      type: investment.type,
      amount: investment.amount,
      currentValue: investment.currentValue,
      purchaseDate: investment.purchaseDate.split('T')[0],
      notes: investment.notes || '',
      color: investment.color,
    });
    setEditingId(investment.id || null);
    setIsAdding(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Hapus investasi ini?')) {
      await deleteInvestment(id);
      loadInvestments();
    }
  };

  const totalInvested = investments.reduce((acc, i) => acc + i.amount, 0);
  const totalCurrentValue = investments.reduce((acc, i) => acc + i.currentValue, 0);
  const totalGainLoss = totalCurrentValue - totalInvested;
  const percentageGainLoss = totalInvested > 0 ? ((totalGainLoss / totalInvested) * 100) : 0;

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Investasi</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      {/* Summary */}
      <div className="px-6 py-4 bg-gradient-to-r from-primary/20 to-secondary/20 border-b border-border/50">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-zinc-400 text-xs">Total Investasi</p>
            <p className="text-xl font-bold text-white mt-1">{formatCurrency(totalInvested)}</p>
          </div>
          <div>
            <p className="text-zinc-400 text-xs">Nilai Saat Ini</p>
            <p className="text-xl font-bold text-white mt-1">{formatCurrency(totalCurrentValue)}</p>
          </div>
        </div>
        <div className={`mt-3 flex items-center gap-2 ${totalGainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
          {totalGainLoss >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          <span className="font-medium">
            {totalGainLoss >= 0 ? '+' : ''}{formatCurrency(totalGainLoss)} ({percentageGainLoss.toFixed(1)}%)
          </span>
        </div>
      </div>

      {/* Investment List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {investments.length === 0 && !isAdding && (
          <div className="text-center py-10">
            <TrendingUp size={48} className="mx-auto text-zinc-700 mb-4" />
            <p className="text-zinc-500">Belum ada investasi</p>
          </div>
        )}

        {investments.map((investment) => {
          const typeInfo = INVESTMENT_TYPES.find(t => t.id === investment.type);
          const IconComponent = typeInfo?.icon || TrendingUp;
          const gainLoss = investment.currentValue - investment.amount;
          const gainLossPercent = investment.amount > 0 ? ((gainLoss / investment.amount) * 100) : 0;
          
          return (
            <div key={investment.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${investment.color}20` }}
                  >
                    <IconComponent size={24} style={{ color: investment.color }} />
                  </div>
                  <div>
                    <p className="text-white font-medium">{investment.name}</p>
                    <p className="text-zinc-500 text-xs">{typeInfo?.label}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">{formatCurrency(investment.currentValue)}</p>
                  <p className={`text-xs ${gainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {gainLoss >= 0 ? '+' : ''}{gainLossPercent.toFixed(1)}%
                  </p>
                  <div className="flex gap-2 mt-1">
                    <button onClick={() => handleEdit(investment)} className="text-zinc-500 hover:text-primary">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => investment.id && handleDelete(investment.id)} className="text-zinc-500 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add/Edit Form */}
        {isAdding && (
          <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-primary/30 p-4 space-y-4">
            <div>
              <label className="text-zinc-400 text-xs font-medium">Nama Investasi</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                placeholder="Contoh: Bitcoin BTC"
                required
              />
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Jenis Investasi</label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {INVESTMENT_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, type: type.id as any, color: type.color })}
                    className={`p-2 rounded-lg border flex flex-col items-center gap-1 transition-all ${formData.type === type.id ? 'border-primary bg-primary/10' : 'border-border'}`}
                  >
                    <type.icon size={16} style={{ color: type.color }} />
                    <span className="text-[8px] text-zinc-400">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-400 text-xs font-medium">Nilai Awal</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-zinc-400 text-xs font-medium">Nilai Saat Ini</label>
                <input
                  type="number"
                  value={formData.currentValue}
                  onChange={(e) => setFormData({ ...formData, currentValue: Number(e.target.value) })}
                  className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Tanggal Pembelian</label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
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
            <Plus size={20} /> Tambah Investasi
          </button>
        </div>
      )}
    </div>
  );
}

