import { formatCurrency } from '@/lib/utils';
import { ArrowUpRight, ArrowDownLeft, TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
  expense: number;
  total: number;
  limit?: number;
}

export default function BudgetCard({ expense, total, limit = 5000000 }: Props) {
  const percentage = Math.min(Math.round((expense / limit) * 100), 100);
  const isPositive = total >= 0;

  return (
    <div className="px-6 py-4 shrink-0 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-card rounded-[28px] p-6 border border-border relative overflow-hidden group">
        
        {/* Decorative subtle background circle */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none group-hover:bg-primary/10 transition-colors duration-500"></div>

        <div className="flex justify-between items-start mb-6">
          <span className="bg-white/5 text-zinc-300 px-3 py-1 rounded-full text-[10px] font-medium border border-white/5">
            Main Wallet
          </span>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-glow ${isPositive ? 'bg-primary text-white' : 'bg-danger text-white'}`}>
            {isPositive ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
          </div>
        </div>

        <div className="mb-6">
           <p className="text-zinc-400 text-xs font-medium mb-1">Total Balance</p>
           <h2 className={`text-3xl font-bold tracking-tight flex items-center gap-2 ${isPositive ? 'text-white' : 'text-red-400'}`}>
             {isPositive ? '' : '-'}{formatCurrency(Math.abs(total))}
             {isPositive ? <TrendingUp size={20} className="text-primary" /> : <TrendingDown size={20} className="text-red-400" />}
           </h2>
        </div>

        {/* Progress Minimalis */}
        <div>
          <div className="flex justify-between text-[10px] text-zinc-500 mb-2 font-medium uppercase tracking-wider">
            <span>Monthly Budget</span>
            <span className={`${percentage > 100 ? 'text-red-400' : 'text-white'}`}>{percentage}%</span>
          </div>
          <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-700 ease-out ${percentage > 100 ? 'bg-red-500' : 'bg-primary'}`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>

      </div>
    </div>
  );
}

