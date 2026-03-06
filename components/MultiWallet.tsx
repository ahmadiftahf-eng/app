'use client';
import { useState, useEffect } from 'react';
import { Wallet as WalletIcon, Plus, CreditCard, Banknote, Smartphone, Bitcoin, Trash2, Edit2, Check, X } from 'lucide-react';
import { Wallet } from '@/types/finance';
import { getWallets, addWallet, updateWallet, deleteWallet } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const WALLET_TYPES = [
  { id: 'cash', label: 'Tunai', icon: Banknote, color: '#22C55E' },
  { id: 'bank', label: 'Bank', icon: CreditCard, color: '#3B82F6' },
  { id: 'ewallet', label: 'E-Wallet', icon: Smartphone, color: '#8B5CF6' },
  { id: 'crypto', label: 'Crypto', icon: Bitcoin, color: '#F59E0B' },
];

const COLORS = ['#22C55E', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'];

export default function MultiWallet({ isOpen, onClose }: Props) {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'cash' as 'cash' | 'bank' | 'ewallet' | 'crypto',
    balance: 0,
    color: '#22C55E',
    icon: 'wallet',
    isDefault: false,
  });

  useEffect(() => {
    if (isOpen) loadWallets();
  }, [isOpen]);

  const loadWallets = async () => {
    const data = await getWallets();
    setWallets(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const wallet: Wallet = {
      ...formData,
      createdAt: new Date().toISOString(),
    };
    
    if (editingId) {
      await updateWallet({ ...wallet, id: editingId });
    } else {
      await addWallet(wallet);
    }
    
    setFormData({ name: '', type: 'cash', balance: 0, color: '#22C55E', icon: 'wallet', isDefault: false });
    setIsAdding(false);
    setEditingId(null);
    loadWallets();
  };

  const handleEdit = (wallet: Wallet) => {
    setFormData({
      name: wallet.name,
      type: wallet.type,
      balance: wallet.balance,
      color: wallet.color,
      icon: wallet.icon || 'wallet',
      isDefault: wallet.isDefault,
    });
    setEditingId(wallet.id || null);
    setIsAdding(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Hapus dompet ini?')) {
      await deleteWallet(id);
      loadWallets();
    }
  };

  const setAsDefault = async (wallet: Wallet) => {
    // Update all wallets to not default
    for (const w of wallets) {
      if (w.isDefault && w.id !== wallet.id) {
        await updateWallet({ ...w, isDefault: false });
      }
    }
    await updateWallet({ ...wallet, isDefault: true });
    loadWallets();
  };

  const totalBalance = wallets.reduce((acc, w) => acc + w.balance, 0);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Multi Dompet</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      {/* Total Balance */}
      <div className="px-6 py-4 bg-gradient-to-r from-primary/20 to-secondary/20 border-b border-border/50">
        <p className="text-zinc-400 text-xs font-medium uppercase tracking-wider">Total Saldo</p>
        <p className="text-3xl font-bold text-white mt-1">{formatCurrency(totalBalance)}</p>
      </div>

      {/* Wallet List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {wallets.length === 0 && !isAdding && (
          <div className="text-center py-10">
            <WalletIcon size={48} className="mx-auto text-zinc-700 mb-4" />
            <p className="text-zinc-500">Belum ada dompet</p>
          </div>
        )}

        {wallets.map((wallet) => {
          const typeInfo = WALLET_TYPES.find(t => t.id === wallet.type);
          const IconComponent = typeInfo?.icon || WalletIcon;
          
          return (
            <div key={wallet.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${wallet.color}20` }}
                  >
                    <IconComponent size={24} style={{ color: wallet.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-white font-medium">{wallet.name}</p>
                      {wallet.isDefault && <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full">Utama</span>}
                    </div>
                    <p className="text-zinc-500 text-xs">{typeInfo?.label}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">{formatCurrency(wallet.balance)}</p>
                  <div className="flex gap-2 mt-1">
                    <button onClick={() => handleEdit(wallet)} className="text-zinc-500 hover:text-primary">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => wallet.id && handleDelete(wallet.id)} className="text-zinc-500 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                    {!wallet.isDefault && (
                      <button onClick={() => setAsDefault(wallet)} className="text-zinc-500 hover:text-green-500">
                        <Check size={14} />
                      </button>
                    )}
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
              <label className="text-zinc-400 text-xs font-medium">Nama Dompet</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                placeholder="Contoh: Bank BCA"
                required
              />
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Jenis</label>
              <div className="flex gap-2 mt-2">
                {WALLET_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, type: type.id as any, color: type.color })}
                    className={`flex-1 p-3 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                      formData.type === type.id ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    <type.icon size={20} style={{ color: type.color }} />
                    <span className="text-[10px] text-zinc-400">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Saldo Awal</label>
              <input
                type="number"
                value={formData.balance}
                onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
              />
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Warna</label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-8 h-8 rounded-full transition-all ${formData.color === color ? 'ring-2 ring-white ring-offset-2 ring-offset-background' : ''}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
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

      {/* Add Button */}
      {!isAdding && (
        <div className="px-6 pb-6">
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full bg-card border border-dashed border-zinc-700 text-zinc-400 py-4 rounded-xl flex items-center justify-center gap-2 hover:border-primary hover:text-primary transition-all"
          >
            <Plus size={20} /> Tambah Dompet
          </button>
        </div>
      )}
    </div>
  );
}

