'use client';
import { useState, useEffect } from 'react';
import { Trophy, Flame, Target, Wallet, TrendingUp, Star, Lock, Check } from 'lucide-react';
import { Transaction } from '@/types/finance';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

interface Props {
  transactions: Transaction[];
}

export default function Achievements({ transactions }: Props) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [streak, setStreak] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);

  useEffect(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const count = transactions.length;

    setTotalTransactions(count);
    
    // Calculate streak (simplified - based on consecutive days with transactions)
    const dates = [...new Set(transactions.map(t => t.date.split('T')[0]))].sort().reverse();
    let currentStreak = 0;
    const today = new Date().toISOString().split('T')[0];
    
    if (dates.includes(today)) {
      currentStreak = 1;
      let checkDate = new Date();
      for (let i = 1; i < dates.length; i++) {
        const prevDate = new Date(checkDate);
        prevDate.setDate(prevDate.getDate() - 1);
        if (dates.includes(prevDate.toISOString().split('T')[0])) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
    setStreak(currentStreak);

    // Define achievements
    const newAchievements: Achievement[] = [
      {
        id: 'first_tx',
        name: 'Langkah Pertama',
        description: 'Catat transaksi pertama',
        icon: <Wallet size={24} />,
        unlocked: count >= 1,
        progress: Math.min(count, 1),
        target: 1
      },
      {
        id: '10_tx',
        name: 'Rajin Catat',
        description: 'Catat 10 transaksi',
        icon: <Trophy size={24} />,
        unlocked: count >= 10,
        progress: Math.min(count, 10),
        target: 10
      },
      {
        id: '50_tx',
        name: 'Super Rajin',
        description: 'Catat 50 transaksi',
        icon: <Star size={24} />,
        unlocked: count >= 50,
        progress: Math.min(count, 50),
        target: 50
      },
      {
        id: 'streak_3',
        name: '3 Hari Beruntun',
        description: 'Catat transaksi 3 hari berturut-turut',
        icon: <Flame size={24} />,
        unlocked: streak >= 3,
        progress: Math.min(streak, 3),
        target: 3
      },
      {
        id: 'streak_7',
        name: 'Mingguan',
        description: 'Catat transaksi 7 hari berturut-turut',
        icon: <Flame size={24} />,
        unlocked: streak >= 7,
        progress: Math.min(streak, 7),
        target: 7
      },
      {
        id: 'save_1m',
        name: 'Tabungan 1 Juta',
        description: 'Total tabungan mencapai 1 juta',
        icon: <Target size={24} />,
        unlocked: income >= 1000000,
        progress: Math.min(income, 1000000),
        target: 1000000
      },
      {
        id: 'save_5m',
        name: 'Tabungan 5 Juta',
        description: 'Total tabungan mencapai 5 juta',
        icon: <Target size={24} />,
        unlocked: income >= 5000000,
        progress: Math.min(income, 5000000),
        target: 5000000
      },
      {
        id: 'expense_control',
        name: 'Pengeluaran Terkontrol',
        description: 'Pengeluaran kurang dari 80% pendapatan',
        icon: <TrendingUp size={24} />,
        unlocked: income > 0 && (expense / income) < 0.8,
        progress: income > 0 ? Math.round((expense / income) * 100) : 100,
        target: 80
      },
    ];

    setAchievements(newAchievements);
  }, [transactions, streak]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="px-6 py-4 space-y-6">
      {/* Streak Card */}
      <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 p-6 rounded-2xl border border-orange-500/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-orange-500/30 flex items-center justify-center text-orange-400">
              <Flame size={24} />
            </div>
            <div>
              <p className="text-white font-bold text-lg">{streak} Hari</p>
              <p className="text-orange-300 text-xs">Streak Harian</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-white font-bold text-2xl">{unlockedCount}/{achievements.length}</p>
            <p className="text-orange-300 text-xs">Achievements</p>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card p-4 rounded-xl border border-border">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Total Transaksi</p>
          <p className="text-white font-bold text-xl mt-1">{totalTransactions}</p>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Achievements</p>
          <p className="text-primary font-bold text-xl mt-1">{unlockedCount}</p>
        </div>
      </div>

      {/* Achievement List */}
      <div className="space-y-3">
        <h3 className="text-white font-bold text-sm">Pencapaian</h3>
        {achievements.map((achievement) => (
          <div 
            key={achievement.id}
            className={`p-4 rounded-xl border transition-all ${
              achievement.unlocked 
                ? 'bg-primary/10 border-primary/30' 
                : 'bg-card border-border opacity-60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                achievement.unlocked ? 'bg-primary text-black' : 'bg-zinc-800 text-zinc-600'
              }`}>
                {achievement.unlocked ? achievement.icon : <Lock size={20} />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className={`font-bold text-sm ${achievement.unlocked ? 'text-white' : 'text-zinc-400'}`}>
                    {achievement.name}
                  </p>
                  {achievement.unlocked && <Check size={14} className="text-primary" />}
                </div>
                <p className="text-zinc-500 text-[10px]">{achievement.description}</p>
                
                {/* Progress Bar */}
                {!achievement.unlocked && achievement.target && (
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
                      <span>Progress</span>
                      <span>{achievement.progress}/{achievement.target}</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${(achievement.progress! / achievement.target!) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

