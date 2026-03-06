'use client';
import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Calendar, ArrowRight, Download, PieChart } from 'lucide-react';
import { Transaction } from '@/types/finance';
import { formatCurrency } from '@/lib/utils';

interface Props {
  transactions: Transaction[];
}

export default function MonthlyReport({ transactions }: Props) {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const currentMonthData = useMemo(() => {
    return transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  const previousMonthData = useMemo(() => {
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    return transactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === prevMonth && date.getFullYear() === prevYear;
    });
  }, [transactions, currentMonth, currentYear]);

  const currentStats = useMemo(() => {
    const income = currentMonthData.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = currentMonthData.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [currentMonthData]);

  const previousStats = useMemo(() => {
    const income = previousMonthData.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = previousMonthData.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [previousMonthData]);

  const getChangePercent = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const getCategoryBreakdown = () => {
    const expenses = currentMonthData.filter(t => t.type === 'expense');
    const grouped: Record<string, number> = {};
    const total = expenses.reduce((acc, t) => acc + t.amount, 0);

    expenses.forEach(t => {
      grouped[t.category] = (grouped[t.category] || 0) + t.amount;
    });

    return Object.entries(grouped)
      .map(([name, amount]) => ({
        name,
        amount,
        percent: total > 0 ? Math.round((amount / total) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  };

  const categories = getCategoryBreakdown();
  const monthName = new Date(currentYear, currentMonth).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  return (
    <div className="px-6 py-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar size={20} className="text-primary" />
          <h2 className="text-white font-bold text-lg">{monthName}</h2>
        </div>
      </div>

      {/* Comparison with Previous Month */}
      <div className="bg-card rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-4">
          <ArrowRight size={16} className="text-zinc-500" />
          <span className="text-zinc-500 text-xs">Dibanding Bulan Lalu</span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Income Comparison */}
          <div className="text-center p-3 bg-zinc-900/50 rounded-xl">
            <p className="text-zinc-500 text-[10px] font-bold uppercase mb-1">Pemasukan</p>
            <p className="text-white font-bold text-sm">{formatCurrency(currentStats.income)}</p>
            <div className={`flex items-center justify-center gap-1 mt-1 ${getChangePercent(currentStats.income, previousStats.income) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {getChangePercent(currentStats.income, previousStats.income) >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span className="text-[10px]">{Math.abs(getChangePercent(currentStats.income, previousStats.income))}%</span>
            </div>
          </div>

          {/* Expense Comparison */}
          <div className="text-center p-3 bg-zinc-900/50 rounded-xl">
            <p className="text-zinc-500 text-[10px] font-bold uppercase mb-1">Pengeluaran</p>
            <p className="text-white font-bold text-sm">{formatCurrency(currentStats.expense)}</p>
            <div className={`flex items-center justify-center gap-1 mt-1 ${getChangePercent(currentStats.expense, previousStats.expense) <= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {getChangePercent(currentStats.expense, previousStats.expense) <= 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
              <span className="text-[10px]">{Math.abs(getChangePercent(currentStats.expense, previousStats.expense))}%</span>
            </div>
          </div>

          {/* Balance Comparison */}
          <div className="text-center p-3 bg-zinc-900/50 rounded-xl">
            <p className="text-zinc-500 text-[10px] font-bold uppercase mb-1">Saldo</p>
            <p className={`font-bold text-sm ${currentStats.balance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {formatCurrency(currentStats.balance)}
            </p>
            <div className={`flex items-center justify-center gap-1 mt-1 ${getChangePercent(currentStats.balance, previousStats.balance) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {getChangePercent(currentStats.balance, previousStats.balance) >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span className="text-[10px]">{Math.abs(getChangePercent(currentStats.balance, previousStats.balance))}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-card rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-4">
          <PieChart size={16} className="text-primary" />
          <h3 className="text-white font-bold text-sm">Pengeluaran per Kategori</h3>
        </div>

        {categories.length === 0 ? (
          <p className="text-zinc-500 text-xs text-center py-4">Belum ada data pengeluaran bulan ini</p>
        ) : (
          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white font-medium">{cat.name}</span>
                    <span className="text-zinc-400">{formatCurrency(cat.amount)}</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-green-400 rounded-full"
                      style={{ width: `${cat.percent}%` }}
                    ></div>
                  </div>
                </div>
                <span className="text-primary font-bold text-xs w-12 text-right">{cat.percent}%</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Monthly Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-500/10 p-4 rounded-xl border border-green-500/30">
          <p className="text-green-400 text-[10px] font-bold uppercase">Total Pemasukan</p>
          <p className="text-green-400 font-bold text-lg mt-1">{formatCurrency(currentStats.income)}</p>
        </div>
        <div className="bg-red-500/10 p-4 rounded-xl border border-red-500/30">
          <p className="text-red-400 text-[10px] font-bold uppercase">Total Pengeluaran</p>
          <p className="text-red-400 font-bold text-lg mt-1">{formatCurrency(currentStats.expense)}</p>
        </div>
      </div>
    </div>
  );
}

