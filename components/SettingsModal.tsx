'use client';
import { useState } from 'react';
import { X, Wallet, TrendingUp, HandCoins, Repeat, Bell, Tag, Moon, Sun, Download, Trash2, Lock, Info, ChevronRight } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenFeature: (feature: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

interface SettingItem {
  id: string;
  label: string;
  description: string;
  icon: any;
  color: string;
}

export default function SettingsModal({ isOpen, onClose, onOpenFeature, isDarkMode, onToggleDarkMode }: Props) {
  const [activeSection, setActiveSection] = useState<'main' | 'features' | 'data' | 'about'>('main');

  const featureItems: SettingItem[] = [
    { id: 'wallets', label: 'Multi Dompet', description: 'Kelola多个 dompet/cara pembayaran', icon: Wallet, color: '#22C55E' },
    { id: 'investments', label: 'Investasi', description: 'Lacak investasi Saham, Crypto, Emas', icon: TrendingUp, color: '#8B5CF6' },
    { id: 'debts', label: 'Hutang & Piutang', description: 'Kelola hutang dan piutang', icon: HandCoins, color: '#EF4444' },
    { id: 'recurring', label: 'Transaksi Berulang', description: 'Atur transaksi otomatis', icon: Repeat, color: '#F59E0B' },
    { id: 'bills', label: 'Reminder Tagihan', description: 'Notifikasi tagihan bulanan', icon: Bell, color: '#3B82F6' },
    { id: 'categories', label: 'Kelola Kategori', description: 'Tambah/edit kategori transaksi', icon: Tag, color: '#EC4899' },
  ];

  const dataItems: SettingItem[] = [
    { id: 'export', label: 'Export Data', description: 'Download data sebagai CSV', icon: Download, color: '#06B6D4' },
    { id: 'clear', label: 'Hapus Semua Data', description: 'Reset aplikasi', icon: Trash2, color: '#EF4444' },
    { id: 'lock', label: 'Kunci Aplikasi', description: 'Aktifkan PIN keamanan', icon: Lock, color: '#F59E0B' },
  ];

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      {/* Header */}
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">
          {activeSection === 'main' ? 'Pengaturan' : 
           activeSection === 'features' ? 'Fitur Lengkap' : 
           activeSection === 'data' ? 'Data & Privasi' : 'Tentang'}
        </h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        
        {/* MAIN SECTION */}
        {activeSection === 'main' && (
          <div className="space-y-6">
            {/* Quick Features */}
            <div>
              <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-3">Fitur Utama</h3>
              <div className="grid grid-cols-2 gap-3">
                {featureItems.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onOpenFeature(item.id)}
                    className="bg-card rounded-xl border border-border p-4 flex flex-col items-center gap-2 hover:border-primary/50 transition-all group"
                  >
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${item.color}20` }}
                    >
                      <item.icon size={24} style={{ color: item.color }} />
                    </div>
                    <span className="text-white text-sm font-medium">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* More Features Button */}
            <button
              onClick={() => setActiveSection('features')}
              className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:border-primary/50 transition-all"
            >
              <span className="text-white text-sm font-medium">Semua Fitur</span>
              <ChevronRight size={20} className="text-zinc-500" />
            </button>

            {/* Settings List */}
            <div>
              <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-3">Pengaturan</h3>
              <div className="space-y-2">
                <button
                  onClick={onToggleDarkMode}
                  className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:border-primary/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    {isDarkMode ? <Moon size={20} className="text-primary" /> : <Sun size={20} className="text-yellow-500" />}
                    <span className="text-white text-sm font-medium">{isDarkMode ? 'Mode Gelap' : 'Mode Terang'}</span>
                  </div>
                  <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-primary' : 'bg-zinc-600'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-4' : ''}`} />
                  </div>
                </button>

                <button
                  onClick={() => setActiveSection('data')}
                  className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:border-primary/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Download size={20} className="text-cyan-500" />
                    <span className="text-white text-sm font-medium">Data & Privasi</span>
                  </div>
                  <ChevronRight size={20} className="text-zinc-500" />
                </button>

                <button
                  onClick={() => setActiveSection('about')}
                  className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:border-primary/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Info size={20} className="text-zinc-400" />
                    <span className="text-white text-sm font-medium">Tentang Aplikasi</span>
                  </div>
                  <ChevronRight size={20} className="text-zinc-500" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FEATURES SECTION */}
        {activeSection === 'features' && (
          <div className="space-y-4">
            {featureItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenFeature(item.id)}
                className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:border-primary/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${item.color}20` }}
                  >
                    <item.icon size={20} style={{ color: item.color }} />
                  </div>
                  <div className="text-left">
                    <p className="text-white text-sm font-medium">{item.label}</p>
                    <p className="text-zinc-500 text-xs">{item.description}</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-zinc-500" />
              </button>
            ))}
          </div>
        )}

        {/* DATA SECTION */}
        {activeSection === 'data' && (
          <div className="space-y-4">
            {dataItems.map((item) => (
              <button
                key={item.id}
                onClick={() => item.id === 'export' ? alert('Export data...') : item.id === 'clear' ? confirm('Hapus semua data?') : onOpenFeature(item.id)}
                className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:border-primary/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${item.color}20` }}
                  >
                    <item.icon size={20} style={{ color: item.color }} />
                  </div>
                  <div className="text-left">
                    <p className="text-white text-sm font-medium">{item.label}</p>
                    <p className="text-zinc-500 text-xs">{item.description}</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-zinc-500" />
              </button>
            ))}
          </div>
        )}

        {/* ABOUT SECTION */}
        {activeSection === 'about' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-primary rounded-2xl mx-auto flex items-center justify-center mb-4">
              <span className="text-3xl font-bold text-black">F</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-1">Finance Tracker</h3>
            <p className="text-zinc-500 text-sm mb-4">Versi 2.0.0</p>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Aplikasi pelacak keuangan pribadi dengan berbagai fitur lengkap.
              Dibuat dengan Next.js, Tailwind CSS, dan IndexedDB.
            </p>
            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-zinc-600 text-xs">© 2026 Finance Tracker</p>
            </div>
          </div>
        )}

      </div>

      {/* Back Button */}
      {activeSection !== 'main' && (
        <div className="px-6 pb-6">
          <button
            onClick={() => setActiveSection('main')}
            className="w-full bg-card border border-border text-white py-3 rounded-xl font-medium hover:bg-zinc-800 transition-all"
          >
            Kembali
          </button>
        </div>
      )}
    </div>
  );
}

