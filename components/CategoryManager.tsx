'use client';
import { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, Edit2, X, Coffee, Car, ShoppingBag, Home, Zap, Briefcase, TrendingUp, MoreHorizontal } from 'lucide-react';
import { Category } from '@/types/finance';
import { getCategories, addCategory, updateCategory, deleteCategory } from '@/lib/db';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_ICONS: Record<string, any> = {
  coffee: Coffee,
  car: Car,
  'shopping-bag': ShoppingBag,
  home: Home,
  zap: Zap,
  briefcase: Briefcase,
  'trending-up': TrendingUp,
  'more-horizontal': MoreHorizontal,
};

const PRESET_COLORS = ['#22C55E', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16', '#14B8A6', '#F97316'];

export default function CategoryManager({ isOpen, onClose }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense' as 'income' | 'expense',
    icon: 'coffee',
    color: '#22C55E',
  });

  useEffect(() => {
    if (isOpen) loadCategories();
  }, [isOpen]);

  const loadCategories = async () => {
    const data = await getCategories();
    setCategories(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const category: Category = {
      ...formData,
      isDefault: false,
    };
    
    if (editingId) {
      await updateCategory({ ...category, id: editingId });
    } else {
      await addCategory(category);
    }
    
    setFormData({ name: '', type: 'expense', icon: 'coffee', color: '#22C55E' });
    setIsAdding(false);
    setEditingId(null);
    loadCategories();
  };

  const handleEdit = (category: Category) => {
    setFormData({
      name: category.name,
      type: category.type,
      icon: category.icon,
      color: category.color,
    });
    setEditingId(category.id || null);
    setIsAdding(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Hapus kategori ini?')) {
      await deleteCategory(id);
      loadCategories();
    }
  };

  const filteredCategories = categories.filter(c => filter === 'all' || c.type === filter);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Kategori</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      {/* Filter */}
      <div className="px-6 py-3 border-b border-border/50">
        <div className="bg-card p-1 rounded-lg flex">
          {(['all', 'expense', 'income'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 rounded-md text-xs font-medium transition-all ${
                filter === f 
                  ? f === 'income' ? 'bg-primary text-black' : 'bg-zinc-700 text-white'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {f === 'all' ? 'Semua' : f === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
            </button>
          ))}
        </div>
      </div>

      {/* Category List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
        {filteredCategories.map((category) => {
          const IconComponent = DEFAULT_ICONS[category.icon] || MoreHorizontal;
          
          return (
            <div key={category.id} className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${category.color}20` }}
                >
                  <IconComponent size={20} style={{ color: category.color }} />
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{category.name}</p>
                  <p className="text-zinc-500 text-xs">{category.type === 'expense' ? 'Pengeluaran' : 'Pemasukan'}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {!category.isDefault && (
                  <>
                    <button onClick={() => handleEdit(category)} className="text-zinc-500 hover:text-primary p-1">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => category.id && handleDelete(category.id)} className="text-zinc-500 hover:text-red-500 p-1">
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
                {category.isDefault && <span className="text-[10px] text-zinc-600">Default</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="px-6 pb-4">
          <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-primary/30 p-4 space-y-4">
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'expense' })}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                  formData.type === 'expense' ? 'bg-zinc-700 text-white' : 'text-zinc-500'
                }`}
              >
                Pengeluaran
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'income' })}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                  formData.type === 'income' ? 'bg-primary text-black' : 'text-zinc-500'
                }`}
              >
                Pemasukan
              </button>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Nama Kategori</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-3 text-white mt-1"
                placeholder="Contoh: Belanja Bulanan"
                required
              />
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Ikon</label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {Object.entries(DEFAULT_ICONS).map(([key, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: key })}
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-all ${
                      formData.icon === key ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    <Icon size={18} className={formData.icon === key ? 'text-primary' : 'text-zinc-400'} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-zinc-400 text-xs font-medium">Warna</label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {PRESET_COLORS.map((color) => (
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
        </div>
      )}

      {!isAdding && (
        <div className="px-6 pb-6">
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full bg-card border border-dashed border-zinc-700 text-zinc-400 py-4 rounded-xl flex items-center justify-center gap-2 hover:border-primary hover:text-primary transition-all"
          >
            <Plus size={20} /> Tambah Kategori
          </button>
        </div>
      )}
    </div>
  );
}

