'use client';
import { useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { Transaction } from '@/types/finance';
import { formatCurrency } from '@/lib/utils';

interface Props {
  transactions: Transaction[];
}

export default function SpendingTrends({ transactions }: Props) {
  const trendData = useMemo(() => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
      });
      
      const income = monthTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
      const expense = monthTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
      
      months.push({
        month: date.toLocaleDateString('id-ID', { month: 'short' }),
        year: date.getFullYear(),
        income,
        expense,
        balance: income - expense
      });
    }
    
    return months;
  }, [transactions]);

  const currentMonth = trendData[trendData.length - 1];
  const previousMonth = trendData[trendData.length - 2];

  const getTrend = (current: number, previous: number) => {
    if (previous === 0) return { percent: 0, direction: 'neutral' as const };
    const percent = Math.round(((current - previous) / previous) * 100);
    return {
      percent: Math.abs(percent),
      direction: percent >= 0 ? 'up' as const : 'down' as const
    };
  };

  const incomeTrend = getTrend(currentMonth?.income || 0, previousMonth?.income || 0);
  const expenseTrend = getTrend(currentMonth?.expense || 0, previousMonth?.expense || 0);
  const balanceTrend = getTrend(currentMonth?.balance || 0, previousMonth?.balance || 0);

  return (
    <div className="px-6 py-4 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Calendar size={20} className="text-primary" />
        <h2 className="text-white font-bold text-lg">Tren 6 Bulan Terakhir</h2>
      </div>

      {/* Trend Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card p-4 rounded-xl border border-border">
          <p className="text-zinc-500 text-[10px] font-bold uppercase">Pemasukan</p>
          <p className="text-white font-bold text-sm mt-1">{formatCurrency(currentMonth?.income || 0)}</p>
          <div className={`flex items-center gap-1 mt-1 ${incomeTrend.direction === 'up' ? 'text-green-500' : 'text-red-500'}`}>
            {incomeTrend.direction === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span className="text-[10px]">{incomeTrend.percent}%</span>
          </div>
        </div>

        <div className="bg-card p-4 rounded-xl border border-border">
          <p className="text-zinc-500 text-[10px] font-bold uppercase">Pengeluaran</p>
          <p className="text-white font-bold text-sm mt-1">{formatCurrency(currentMonth?.expense || 0)}</p>
          <div className={`flex items-center gap-1 mt-1 ${expenseTrend.direction === 'down' ? 'text-green-500' : 'text-red-500'}`}>
            {expenseTrend.direction === 'down' ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
            <span className="text-[10px]">{expenseTrend.percent}%</span>
          </div>
        </div>

        <div className="bg-card p-4 rounded-xl border border-border">
          <p className="text-zinc-500 text-[10px] font-bold uppercase">Saldo</p>
          <p className={`font-bold text-sm mt-1 ${(currentMonth?.balance || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {formatCurrency(currentMonth?.balance || 0)}
          </p>
          <div className={`flex items-center gap-1 mt-1 ${balanceTrend.direction === 'up' ? 'text-green-500' : 'text-red-500'}`}>
            {balanceTrend.direction === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span className="text-[10px]">{balanceTrend.percent}%</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-card rounded-2xl p-4 border border-border">
        <h3 className="text-white font-bold text-sm mb-4">Grafik Tren</h3>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3}/>
                  <stop offset="100%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis 
                dataKey="month" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#71717a', fontSize: 11}}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#71717a', fontSize: 10}}
                tickFormatter={(value) => `${(value / 1000000).toFixed(1)}jt`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#18181b', 
                  border: '1px solid #27272a',
                  borderRadius: '12px',
                  padding: '8px 12px'
                }}
                labelStyle={{ color: '#a1a1aa', fontSize: '12px', marginBottom: '4px' }}
                formatter={(value: number) => [formatCurrency(value), '']}
              />
              <Area 
                type="monotone" 
                dataKey="income" 
                stroke="#22c55e" 
                strokeWidth={2}
                fill="url(#incomeGradient)" 
                name="Pemasukan"
              />
              <Area 
                type="monotone" 
                dataKey="expense" 
                stroke="#ef4444" 
                strokeWidth={2}
                fill="url(#expenseGradient)" 
                name="Pengeluaran"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-6 mt-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-[10px] text-zinc-400">Pemasukan</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-[10px] text-zinc-400">Pengeluaran</span>
          </div>
        </div>
      </div>

      {/* Monthly Breakdown */}
      <div className="bg-card rounded-2xl p-4 border border-border">
        <h3 className="text-white font-bold text-sm mb-4">Rincian per Bulan</h3>
        <div className="space-y-3">
          {trendData.map((data, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-xl">
              <div>
                <p className="text-white font-medium text-sm">{data.month} {data.year}</p>
                <p className="text-zinc-500 text-[10px]">Income: {formatCurrency(data.income)}</p>
              </div>
              <div className="text-right">
                <p className={`font-bold text-sm ${data.balance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {formatCurrency(data.balance)}
                </p>
                <p className="text-zinc-500 text-[10px]">Expense: {formatCurrency(data.expense)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

