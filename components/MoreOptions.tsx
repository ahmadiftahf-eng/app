'use client';
import { useState } from 'react';

import { X, Wallet, PieChart, Trophy, Bell, TrendingUp, ChevronRight, User } from 'lucide-react';
import ProfilePage from './Profile/ProfilePage';
import MonthlyReport from './MonthlyReport';
import SpendingTrends from './SpendingTrends';
import Achievements from './Achievements';
import CategoryBudgetModal from './CategoryBudgetModal';
import BillReminderModal from './BillReminderModal';
import { Transaction } from '@/types/finance';
import { getBudgets, saveBudgets, getBills, saveBills, BudgetCategory } from '@/lib/settings';


interface Props {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  profile: {
    name: string;
    imageUrl: string | null;
    email: string;
    phone: string;
    website: string;
    location: string;
  };
  onEditProfile: () => void;
  onOpenSettings: () => void;
}


type MoreTab = 'profile' | 'report' | 'trends' | 'achievements' | 'budget' | 'bills';

export default function MoreOptions({ isOpen, onClose, transactions, profile, onEditProfile, onOpenSettings }: Props) {
  const [activeTab, setActiveTab] = useState<MoreTab | null>(null);
  const [budgets, setBudgets] = useState<BudgetCategory[]>(getBudgets);

  if (!isOpen) return null;


  const menuItems = [
    { id: 'profile' as MoreTab, icon: <User size={20} />, label: 'Profil Saya', description: 'Lihat & edit profil' },
    { id: 'report' as MoreTab, icon: <PieChart size={20} />, label: 'Laporan Bulanan', description: 'Lihat ringkasan bulan ini' },
    { id: 'trends' as MoreTab, icon: <TrendingUp size={20} />, label: 'Tren Pengeluaran', description: 'Grafik 6 bulan terakhir' },
    { id: 'achievements' as MoreTab, icon: <Trophy size={20} />, label: 'Pencapaian', description: 'Badge & streak harian' },
    { id: 'budget' as MoreTab, icon: <Wallet size={20} />, label: 'Budget Kategori', description: 'Atur budget per kategori' },
    { id: 'bills' as MoreTab, icon: <Bell size={20} />, label: 'Pengingat Tagihan', description: 'Kelola tagihan bulanan' },
  ];


  if (activeTab === 'profile') {
    return (
      <ProfilePage 
        profile={profile} 
        onEditClick={onEditProfile}
        onSettingsClick={onOpenSettings}
      />
    );
  }

  if (activeTab === 'report') {
    return <MonthlyReport transactions={transactions} />;
  }

  if (activeTab === 'trends') {
    return <SpendingTrends transactions={transactions} />;
  }

  if (activeTab === 'achievements') {
    return <Achievements transactions={transactions} />;
  }

  if (activeTab === 'budget') {
    return (
      <CategoryBudgetModal
        isOpen={true}
        onClose={() => setActiveTab(null)}
        budgets={budgets}
        onSaveBudgets={(newBudgets) => {
          setBudgets(newBudgets);
          saveBudgets(newBudgets);
        }}
      />
    );
  }

  if (activeTab === 'bills') {
    return (
      <BillReminderModal
        isOpen={true}
        onClose={() => setActiveTab(null)}
      />
    );
  }

  // Main Menu
  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Fitur Lainnya</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className="w-full bg-card p-4 rounded-xl border border-border flex items-center justify-between group hover:border-primary/30 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-black transition-all">
                {item.icon}
              </div>
              <div className="text-left">
                <p className="text-white font-medium text-sm">{item.label}</p>
                <p className="text-zinc-500 text-[10px]">{item.description}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-zinc-600 group-hover:text-primary transition-colors" />
          </button>
        ))}
      </div>
    </div>
  );
}

