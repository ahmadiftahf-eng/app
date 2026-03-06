'use client';
import { useEffect, useState, useMemo } from 'react';
import Header from '@/components/Header';
import BudgetCard from '@/components/BudgetCard';
import ActivityList from '@/components/ActivityList';
import SpendingAnalysis from '@/components/SpendingAnalysis';
import BottomNav from '@/components/BottomNav';
import ProfilePage from '@/components/Profile/ProfilePage';
import MoreOptions from '@/components/MoreOptions';

import AddTransactionModal from '@/components/AddTransactionModal';
import EditProfileModal from '@/components/EditProfileModal';
import SettingsModal from '@/components/SettingsModal';
import { Transaction, WishlistItem } from '@/types/finance';
import { 
  addTransaction, getTransactions, deleteTransaction,
  getWishlists, addWishlist, updateWishlist, deleteWishlist
} from '@/lib/db';
import { getProfile, saveProfile, UserProfile } from '@/lib/profile';
import WishlistCard from '@/components/Wishlist/WishlistCard';
import AddWishlistModal from '@/components/Wishlist/AddWishlistModal';
import WishlistDetailModal from '@/components/Wishlist/WishlistDetailModal';
import LoadingScreen from '@/components/LoadingScreen';
import PinScreen from '@/components/PinScreen';

// New Feature Modals
import MultiWallet from '@/components/MultiWallet';
import InvestmentTracker from '@/components/InvestmentTracker';
import DebtTracker from '@/components/DebtTracker';
import RecurringTransactions from '@/components/RecurringTransactions';
import BillReminderModal from '@/components/BillReminderModal';
import CategoryManager from '@/components/CategoryManager';
import QuickAccessGrid from '@/components/QuickAccessGrid';
import TransactionHistoryModal from '@/components/TransactionHistoryModal';

import { Target, Plus } from 'lucide-react';

export default function Home() {
  const [showAllTransactions, setShowAllTransactions] = useState(false);
const [isLoading, setIsLoading] = useState(true); // Show loading screen on startup
  const [showPin, setShowPin] = useState(false); // Start with false to skip PIN screen
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);

  const [wishlists, setWishlists] = useState<WishlistItem[]>([]);
  const [isAddWishlistModalOpen, setIsAddWishlistModalOpen] = useState(false);
  const [selectedWishlist, setSelectedWishlist] = useState<WishlistItem | null>(null);

  const [activeTab, setActiveTab] = useState<string>('home');
  
  const [profile, setProfile] = useState<UserProfile>({ 
    name: 'Saanndec5ty', 
    imageUrl: null,
    email: 'user@example.com',
    phone: '+62 812 3456 7890',
    website: 'yourwebsite.com',
    location: 'Indonesia'
  });
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // New Feature States
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  const handleOpenFeature = (feature: string) => {
    setActiveFeature(feature);
  };

  const handleToggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  useEffect(() => {
    const loadedProfile = getProfile();
    setProfile(loadedProfile);
  }, []);

  const loadData = async () => {
    const txData = await getTransactions();
    setTransactions(txData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    const wishData = await getWishlists();
    setWishlists(wishData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  };

  useEffect(() => { 
    if (!isLoading && isUnlocked) {
      loadData(); 
    }
  }, [isLoading, isUnlocked]);

  // Handle forgot password - reset PIN and allow new setup
  const handleForgotPassword = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('moneytracker_pin');
    }
    setIsUnlocked(true);
  };

  const stats = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, total: income - expense };
  }, [transactions]);

  const handleAddTransaction = async (tx: Transaction) => { await addTransaction(tx); await loadData(); };
  const handleDeleteTransaction = async (id: number) => { if (confirm('Hapus transaksi?')) { await deleteTransaction(id); await loadData(); } };
  
  const handleAddWishlist = async (item: WishlistItem) => { await addWishlist(item); await loadData(); };
  const handleUpdateWishlist = async (item: WishlistItem) => { await updateWishlist(item); await loadData(); setSelectedWishlist(item); };
  const handleDeleteWishlist = async (id: number) => { 
    await deleteWishlist(id); 
    await loadData(); 
    setSelectedWishlist(null); 
  };

  const handleAddClick = () => {
    if (activeTab === 'wishlist') setIsAddWishlistModalOpen(true);
    else setIsTxModalOpen(true);
  };

  const handleProfileSave = (newProfile: UserProfile) => {
    setProfile(newProfile);
    saveProfile(newProfile);
  };

  // === RENDER LOADING SCREEN ===
  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />;
  }

  // === RENDER PIN SCREEN (Optional - disabled by default) ===
  if (showPin && !isUnlocked) {
    return (
      <PinScreen 
        onSuccess={() => { setIsUnlocked(true); }} 
        isForgotMode={true}
        onForgotPassword={handleForgotPassword}
      />
    );
  }

  // === RENDER SHORT LOADING AFTER PIN SUCCESS ===
  if (showPin && isUnlocked) {
    return <LoadingScreen onComplete={() => setShowPin(false)} />;
  }

  // === MAIN APP RENDER ===
  if (activeTab === 'profile') {
    return (
      <main className="flex flex-col h-full w-full bg-background relative overflow-hidden">
        <ProfilePage 
          profile={profile} 
          onEditClick={() => setIsEditProfileOpen(true)}
          onSettingsClick={() => setIsSettingsOpen(true)}
        />
        <BottomNav currentTab={activeTab} onTabChange={setActiveTab} onAddClick={handleAddClick} />
        <AddTransactionModal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} onSave={handleAddTransaction} />
        <EditProfileModal 
          isOpen={isEditProfileOpen} 
          onClose={() => setIsEditProfileOpen(false)} 
          onSave={handleProfileSave}
          currentProfile={profile}
        />
        <SettingsModal 
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onOpenFeature={handleOpenFeature}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
        />
      </main>
    );
  }

  if (activeTab === 'more') {
    return (
      <main className="flex flex-col h-full w-full bg-background relative overflow-hidden">
        <MoreOptions 
          isOpen={true}
          onClose={() => setActiveTab('home')}
          transactions={transactions}
          profile={profile}
          onEditProfile={() => setIsEditProfileOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <BottomNav currentTab={activeTab} onTabChange={setActiveTab} onAddClick={handleAddClick} />
        <AddTransactionModal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} onSave={handleAddTransaction} />
        <EditProfileModal 
          isOpen={isEditProfileOpen} 
          onClose={() => setIsEditProfileOpen(false)} 
          onSave={handleProfileSave}
          currentProfile={profile}
        />
        <SettingsModal 
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onOpenFeature={handleOpenFeature}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
        />
      </main>
    );
  }

  return (
    <main className="flex flex-col h-full w-full bg-background relative overflow-hidden">
      
      {activeTab === 'home' && (
        <div className="shrink-0 z-20 bg-background w-full">
          <Header profile={profile} />
          <BudgetCard expense={stats.expense} total={stats.total} limit={5000000} />
          
          {/* Quick Access Grid - Akses Cepat ke Fitur */}
          <QuickAccessGrid onOpenFeature={handleOpenFeature} />
          
          <div className="px-6 mt-2 pb-2 flex justify-between items-end border-b border-zinc-800/50">
             <h3 className="font-semibold text-white text-base">Riwayat Transaksi</h3>
             <button 
               onClick={() => setShowAllTransactions(true)}
               className="text-[10px] text-primary hover:underline uppercase tracking-wide"
             >
               Lihat Semua
             </button>
          </div>
        </div>
      )}

      {(activeTab === 'wishlist' || activeTab === 'stats') && (
        <div className="shrink-0 z-20 bg-background w-full pt-10 px-6 pb-6 border-b border-zinc-800/50">
            <div className="flex items-center gap-3">
                {activeTab === 'wishlist' && <Target className="text-primary" size={28} />}
                <h2 className="text-3xl font-extrabold text-white tracking-tight">
                    {activeTab === 'wishlist' ? 'Target Tabungan' : 'Analisis Keuangan'}
                </h2>
            </div>
             {activeTab === 'wishlist' && <p className="text-zinc-400 text-sm mt-1 font-medium">Wujudkan impianmu satu per satu.</p>}
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar w-full pb-28 relative">
        
        {activeTab === 'home' && (
          <ActivityList transactions={transactions} onDelete={handleDeleteTransaction} />
        )}

        {activeTab === 'wishlist' && (
          <div className="px-6 py-4 space-y-4 min-h-full">
             {wishlists.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-60 mt-10 border-2 border-dashed border-zinc-800 rounded-3xl">
                   <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mb-4 border border-zinc-800">
                       <Target size={40} className="text-zinc-700" />
                   </div>
                   <h3 className="text-white font-bold text-lg mb-2">Belum Ada Target</h3>
                   <p className="text-zinc-500 text-sm max-w-[200px] leading-relaxed">Tekan tombol + di bawah untuk mulai membuat target impianmu.</p>
                </div>
             ) : (
                <>
                    {wishlists.map(item => (
                       <WishlistCard key={item.id} item={item} onClick={() => setSelectedWishlist(item)} onDeleteComplete={loadData} />
                    ))}
                    <button onClick={() => setIsAddWishlistModalOpen(true)} className="w-full py-4 rounded-[24px] border-2 border-dashed border-zinc-800 text-zinc-500 text-sm font-bold hover:bg-white/5 hover:text-primary hover:border-primary/30 transition-all flex items-center justify-center gap-2 uppercase tracking-widest group mt-4">
                        <Plus size={18} className="group-hover:scale-110 transition-transform"/> Buat Target Baru
                    </button>
                </>
             )}
          </div>
        )}

        {activeTab === 'stats' && (
          <SpendingAnalysis transactions={transactions} />
        )}
      </div>

      <BottomNav currentTab={activeTab} onTabChange={setActiveTab} onAddClick={handleAddClick} />

      <AddTransactionModal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} onSave={handleAddTransaction} />
      <AddWishlistModal isOpen={isAddWishlistModalOpen} onClose={() => setIsAddWishlistModalOpen(false)} onSave={handleAddWishlist} />
      <WishlistDetailModal item={selectedWishlist} onClose={() => setSelectedWishlist(null)} onUpdate={handleUpdateWishlist} onDelete={handleDeleteWishlist} />
      <EditProfileModal 
        isOpen={isEditProfileOpen} 
        onClose={() => setIsEditProfileOpen(false)} 
        onSave={handleProfileSave}
        currentProfile={profile}
      />
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onOpenFeature={handleOpenFeature}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      {/* New Feature Modals */}
      <MultiWallet isOpen={activeFeature === 'wallets'} onClose={() => setActiveFeature(null)} />
      <InvestmentTracker isOpen={activeFeature === 'investments'} onClose={() => setActiveFeature(null)} />
      <DebtTracker isOpen={activeFeature === 'debts'} onClose={() => setActiveFeature(null)} />
      <RecurringTransactions isOpen={activeFeature === 'recurring'} onClose={() => setActiveFeature(null)} />
      <BillReminderModal isOpen={activeFeature === 'bills'} onClose={() => setActiveFeature(null)} />
      <CategoryManager isOpen={activeFeature === 'categories'} onClose={() => setActiveFeature(null)} />
      
      {/* Transaction History Modal */}
      <TransactionHistoryModal 
        isOpen={showAllTransactions} 
        onClose={() => setShowAllTransactions(false)} 
        transactions={transactions}
        onDelete={handleDeleteTransaction}
      />

    </main>
  );
}
