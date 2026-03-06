import { Home, BarChart2, Plus, Target, User, MoreHorizontal, Settings } from 'lucide-react';

interface Props {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onAddClick: () => void;
}

export default function BottomNav({ currentTab, onTabChange, onAddClick }: Props) {
  const isActive = (tab: string) => currentTab === tab ? 'text-primary' : 'text-zinc-500 hover:text-white';
  
  return (
    <div className="fixed bottom-0 left-0 right-0 px-4 pb-4 z-40 flex justify-center pointer-events-none bg-gradient-to-t from-background via-background/90 to-transparent">
      <div className="bg-card/80 backdrop-blur-xl border border-border rounded-[32px] px-4 py-3 shadow-2xl shadow-primary/5 flex items-center justify-between gap-3 pointer-events-auto w-full max-w-[420px] mx-auto">
        
        <button onClick={() => onTabChange('home')} className={`transition-all p-2 rounded-full group ${isActive('home')}`}>
          <Home size={22} strokeWidth={currentTab === 'home' ? 2.5 : 2} className="group-hover:scale-110 transition-transform"/>
        </button>

        <button onClick={() => onTabChange('wishlist')} className={`transition-all p-2 rounded-full group ${isActive('wishlist')}`}>
          <Target size={22} strokeWidth={currentTab === 'wishlist' ? 2.5 : 2} className="group-hover:scale-110 transition-transform"/>
        </button>

        <button 
          onClick={onAddClick}
          className="bg-primary text-white p-4 rounded-[20px] hover:scale-105 hover:-translate-y-1 transition-all -mt-8 border-[4px] border-background shadow-glow group relative overflow-hidden flex-shrink-0"
        >
          <Plus size={26} strokeWidth={3} className="relative z-10" />
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
        </button>
        
        <button onClick={() => onTabChange('stats')} className={`transition-all p-2 rounded-full group ${isActive('stats')}`}>
          <BarChart2 size={22} strokeWidth={currentTab === 'stats' ? 2.5 : 2} className="group-hover:scale-110 transition-transform"/>
        </button>

        <button onClick={() => onTabChange('more')} className={`transition-all p-2 rounded-full group ${isActive('more')}`}>
           <Settings size={22} strokeWidth={currentTab === 'more' ? 2.5 : 2} className="group-hover:scale-110 transition-transform"/>
        </button>

      </div>
    </div>
  );
}

