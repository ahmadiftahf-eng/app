'use client';
import { useEffect, useState } from 'react';
import { Wallet, TrendingUp, PiggyBank, CreditCard, Sparkles, DollarSign, Coins, Banknote } from 'lucide-react';

interface Props {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: Props) {
  const [progress, setProgress] = useState(0);
  const [currentText, setCurrentText] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [coins, setCoins] = useState<Array<{ id: number; delay: number; x: number; size: number }>>([]);

  const loadingTexts = [
    '💰 Memuat dompet digital...',
    '📊 Menghitung aset...',
    '🎯 Menyiapkan anggaran...',
    '📈 Menganalisis pengeluaran...',
    '💎 Memuat grafik investasi...',
    '🔒 Keamanan Terjamin...',
    '✨ Menyiapkan pengalaman...',
    '🎉 Selamat datang di MoneyTrack!'
  ];

  useEffect(() => {
    // Generate random coins
    const newCoins = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      delay: Math.random() * 5,
      x: Math.random() * 100,
      size: Math.random() * 20 + 20,
    }));
    setCoins(newCoins);

    // Progress animation
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => {
            setIsVisible(false);
            setTimeout(onComplete, 600);
          }, 800);
          return 100;
        }
        return prev + Math.random() * 8 + 2;
      });
    }, 300);

    // Text change animation
    const textInterval = setInterval(() => {
      setCurrentText(prev => {
        if (prev < loadingTexts.length - 1) return prev + 1;
        clearInterval(textInterval);
        return prev;
      });
    }, 1000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(textInterval);
    };
  }, [onComplete]);

  if (!isVisible) {
    return (
      <div className="fixed inset-0 bg-background z-[100] animate-scale-out">
        {/* Empty to trigger fade out */}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background z-[100] flex flex-col items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Orbs */}
        <div className="absolute w-[600px] h-[600px] rounded-full bg-primary/20 blur-[120px] animate-pulse-orb-1"></div>
        <div className="absolute w-[500px] h-[500px] rounded-full bg-accent/15 blur-[100px] animate-pulse-orb-2" style={{ right: '-15%', bottom: '-15%' }}></div>
        <div className="absolute w-[400px] h-[400px] rounded-full bg-secondary/10 blur-[80px] animate-pulse-orb-3" style={{ left: '-10%', top: '10%' }}></div>
        
        {/* Floating Coins Background */}
        {coins.map((coin) => (
          <div
            key={coin.id}
            className="absolute animate-float-coin text-yellow-400/20"
            style={{
              left: `${coin.x}%`,
              bottom: '-50px',
              animationDelay: `${coin.delay}s`,
              animationDuration: `${4 + Math.random() * 3}s`,
            }}
          >
            {coin.id % 3 === 0 ? <Coins size={coin.size} /> : coin.id % 3 === 1 ? <Banknote size={coin.size} /> : <DollarSign size={coin.size} />}
          </div>
        ))}

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="grid-pattern animate-grid-move"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* 3D Rotating Logo Container */}
        <div className="relative mb-10">
          {/* Outer Glow Ring */}
          <div className="absolute inset-0 w-40 h-40 rounded-full bg-gradient-to-r from-primary via-secondary to-accent blur-xl opacity-50 animate-glow-pulse"></div>
          
          {/* Outer Ring - Rotating */}
          <div className="w-36 h-36 rounded-full border-4 border-primary/30 animate-spin-slow flex items-center justify-center">
            <div className="absolute w-32 h-32 rounded-full border-transparent border-t border-4-yellow-400 border-r-yellow-400 animate-spin"></div>
            
            {/* Middle Ring */}
            <div className="w-28 h-28 rounded-full border-2 border-secondary/40 animate-spin-reverse">
              <div className="w-full h-full rounded-full border-2 border-transparent border-b-accent border-l-accent"></div>
            </div>
            
            {/* Inner Circle */}
            <div className="absolute w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl animate-pulse-inner">
              <div className="w-20 h-20 rounded-2xl bg-background flex items-center justify-center">
                <Wallet size={32} className="text-primary" />
              </div>
            </div>
          </div>

          {/* Floating Coins Around */}
          <Sparkles className="absolute -top-4 -right-4 text-yellow-400 animate-bounce" size={28} style={{ animationDelay: '0s' }} />
          <Sparkles className="absolute -bottom-2 -left-6 text-yellow-300 animate-bounce" size={24} style={{ animationDelay: '0.3s' }} />
          <Sparkles className="absolute top-1/2 -right-8 text-yellow-400 animate-bounce" size={20} style={{ animationDelay: '0.6s' }} />
        </div>

        {/* App Name with Gradient */}
        <div className="text-center mb-2">
          <h1 className="text-5xl font-black text-white tracking-wider">
            Money<span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500">Track</span>
          </h1>
        </div>
        <p className="text-zinc-500 text-sm mb-8 font-medium tracking-wide">KELOLA KEUANGAN ANDA DENGAN PINTAR</p>

        {/* Loading Bar Container */}
        <div className="w-72 mb-6">
          <div className="flex justify-between text-xs text-zinc-500 mb-2">
            <span>Memuat...</span>
            <span className="text-primary font-bold">{Math.round(Math.min(progress, 100))}%</span>
          </div>
          <div className="h-3 bg-zinc-800/80 rounded-full overflow-hidden relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 bg-white/5"></div>
            {/* Progress Bar */}
            <div 
              className="h-full bg-gradient-to-r from-primary via-secondary to-yellow-400 rounded-full transition-all duration-300 ease-out relative overflow-hidden"
              style={{ width: `${Math.min(progress, 100)}%` }}
            >
              {/* Shimmer Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            </div>
          </div>
        </div>

        {/* Loading Text with Animation */}
        <div className="h-8 flex items-center justify-center">
          <span 
            key={currentText}
            className="text-zinc-400 text-sm font-medium px-4 animate-text-fade"
          >
            {loadingTexts[currentText]}
          </span>
        </div>

        {/* Feature Icons Row */}
        <div className="flex items-center gap-4 mt-10">
          <div className="w-14 h-14 bg-card rounded-2xl border border-border flex items-center justify-center animate-bounce-icon" style={{ animationDelay: '0s' }}>
            <PiggyBank size={24} className="text-pink-400" />
          </div>
          <div className="w-14 h-14 bg-card rounded-2xl border border-border flex items-center justify-center animate-bounce-icon" style={{ animationDelay: '0.1s' }}>
            <TrendingUp size={24} className="text-green-400" />
          </div>
          <div className="w-14 h-14 bg-card rounded-2xl border border-border flex items-center justify-center animate-bounce-icon" style={{ animationDelay: '0.2s' }}>
            <CreditCard size={24} className="text-blue-400" />
          </div>
          <div className="w-14 h-14 bg-card rounded-2xl border border-border flex items-center justify-center animate-bounce-icon" style={{ animationDelay: '0.3s' }}>
            <Wallet size={24} className="text-primary" />
          </div>
        </div>

        {/* Version */}
        <p className="text-zinc-700 text-xs mt-8 font-medium">v1.0.0 • MoneyTrack</p>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes pulse-orb-1 {
          0%, 100% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.1); opacity: 0.5; }
        }
        @keyframes pulse-orb-2 {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.15); opacity: 0.4; }
        }
        @keyframes pulse-orb-3 {
          0%, 100% { transform: scale(1); opacity: 0.15; }
          50% { transform: scale(1.2); opacity: 0.3; }
        }
        @keyframes float-coin {
          0% { transform: translateY(0) rotate(0deg); opacity: 0; }
          10% { opacity: 0.3; }
          90% { opacity: 0.3; }
          100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes pulse-inner {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes text-fade {
          0% { opacity: 0; transform: translateY(10px); }
          15% { opacity: 1; transform: translateY(0); }
          85% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-10px); }
        }
        @keyframes bounce-icon {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes grid-move {
          0% { background-position: 0 0; }
          100% { background-position: 50px 50px; }
        }
        @keyframes scale-out {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(0.95); }
        }
        
        .animate-pulse-orb-1 { animation: pulse-orb-1 4s ease-in-out infinite; }
        .animate-pulse-orb-2 { animation: pulse-orb-2 5s ease-in-out infinite; }
        .animate-pulse-orb-3 { animation: pulse-orb-3 6s ease-in-out infinite; }
        .animate-float-coin { animation: float-coin 7s linear infinite; }
        .animate-spin-slow { animation: spin-slow 10s linear infinite; }
        .animate-spin-reverse { animation: spin-reverse 6s linear infinite; }
        .animate-pulse-inner { animation: pulse-inner 2s ease-in-out infinite; }
        .animate-glow-pulse { animation: glow-pulse 2s ease-in-out infinite; }
        .animate-shimmer { animation: shimmer 1.5s ease-in-out infinite; }
        .animate-text-fade { animation: text-fade 1s ease-in-out; }
        .animate-bounce-icon { animation: bounce-icon 1.5s ease-in-out infinite; }
        .animate-grid-move { animation: grid-move 20s linear infinite; }
        .animate-scale-out { animation: scale-out 0.5s ease-out forwards; }
        
        .grid-pattern {
          background-image: linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }
      `}</style>
    </div>
  );
}

