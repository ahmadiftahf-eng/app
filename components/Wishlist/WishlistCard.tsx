import { WishlistItem } from '@/types/finance';
import { formatCurrency } from '@/lib/utils';
import { Image as ImageIcon, Target, Trash2 } from 'lucide-react';
import { deleteWishlist } from '@/lib/db';

interface Props {
  item: WishlistItem;
  onClick: () => void;
  onDeleteComplete: () => void;
}

export default function WishlistCard({ item, onClick, onDeleteComplete }: Props) {
  const percentage = item.targetAmount > 0 ? Math.min(Math.round((item.currentAmount / item.targetAmount) * 100), 100) : 0;

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const itemId = item.id;
    if (!itemId) {
      alert('ID tidak valid!');
      return;
    }
    
    const confirmed = confirm(`Yakin ingin menghapus target "${item.name}"?`);
    if (confirmed) {
      try {
        await deleteWishlist(itemId);
        onDeleteComplete();
        alert('Target berhasil dihapus!');
      } catch (error) {
        console.error('Error deleting:', error);
        alert('Gagal menghapus target!');
      }
    }
  };

  return (
    <div 
      className="w-full bg-card rounded-[24px] p-4 border border-border flex items-center gap-4 hover:bg-white/5 hover:border-primary/30 transition-all group relative overflow-hidden shadow-lg"
    >
      {/* Klik area untuk membuka detail */}
      <button 
        onClick={onClick}
        className="absolute inset-0 z-0 cursor-pointer"
        title="Lihat detail"
      />

      {/* Foto / Placeholder */}
      <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-border flex items-center justify-center overflow-hidden shrink-0 relative z-10 shadow-inner">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="text-zinc-700" size={24} />
        )}
      </div>

      {/* Info & Progress */}
      <div className="flex-1 overflow-hidden z-10">
        <h3 className="text-white font-bold text-sm truncate mb-1">{item.name}</h3>
        
        <div className="flex items-center gap-1 text-[10px] text-zinc-400 mb-3 font-medium">
          <Target size={12} className="text-primary" />
          <span>Target: {formatCurrency(item.targetAmount)}</span>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-[10px] mb-1.5 font-bold tracking-wider">
            <span className="text-primary">{formatCurrency(item.currentAmount)}</span>
            <span className="text-zinc-500">{percentage}%</span>
          </div>
          <div className="w-full bg-zinc-800/50 h-2.5 rounded-full overflow-hidden border border-white/5">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-primary to-blue-500 transition-all duration-700 ease-out shadow-glow" 
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Delete Button - selalu visible dan lebih besar */}
      <button 
        onClick={handleDeleteClick}
        className="p-3 bg-danger/10 rounded-full text-danger hover:bg-danger hover:text-white transition-all z-20 flex items-center justify-center"
        title="Hapus target"
        type="button"
      >
        <Trash2 size={18} />
      </button>
      
      {/* Subtle glow effect on hover */}
      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
    </div>
  );
}
