'use client';
import { Wallet, TrendingUp, HandCoins, Repeat, Bell, Tag, CreditCard, PiggyBank } from 'lucide-react';

interface Props {
  onOpenFeature: (feature: string) => void;
}

const features = [
  { id: 'wallets', label: 'Dompet', icon: Wallet, color: '#22C55E', bgColor: 'bg-green-500/20' },
  { id: 'investments', label: 'Investasi', icon: TrendingUp, color: '#8B5CF6', bgColor: 'bg-purple-500/20' },
  { id: 'debts', label: 'Hutang', icon: HandCoins, color: '#EF4444', bgColor: 'bg-red-500/20' },
  { id: 'recurring', label: 'Berulang', icon: Repeat, color: '#F59E0B', bgColor: 'bg-orange-500/20' },
  { id: 'bills', label: 'Tagihan', icon: Bell, color: '#3B82F6', bgColor: 'bg-blue-500/20' },
  { id: 'categories', label: 'Kategori', icon: Tag, color: '#EC4899', bgColor: 'bg-pink-500/20' },
];

export default function QuickAccessGrid({ onOpenFeature }: Props) {
  return (
    <div className="px-6 py-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-white font-semibold text-sm">Akses Cepat</h3>
      </div>
      
      <div className="grid grid-cols-4 gap-3">
        {features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => onOpenFeature(feature.id)}
            className="flex flex-col items-center gap-2 group"
          >
            <div 
              className={`w-14 h-14 rounded-2xl ${feature.bgColor} flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform`}
            >
              <feature.icon size={24} style={{ color: feature.color }} />
            </div>
            <span className="text-[10px] text-zinc-400 font-medium">{feature.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

