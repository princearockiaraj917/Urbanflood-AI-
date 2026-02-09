import React from 'react';
import { CloudRain, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  isScrolled: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isScrolled }) => {
  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-300 ${
        isScrolled 
          ? 'bg-slate-950/80 backdrop-blur-md border-b border-slate-800 shadow-lg shadow-black/20 py-2.5' 
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => window.location.reload()}>
          <div className={`bg-teal-600 p-2 rounded-xl text-white shadow-lg shadow-teal-900/40 transition-all duration-300 ${isScrolled ? 'scale-90' : 'scale-110'}`}>
            <CloudRain size={isScrolled ? 20 : 24} />
          </div>
          <div>
            <h1 className={`font-black text-slate-100 tracking-tighter transition-all ${isScrolled ? 'text-lg' : 'text-2xl'}`}>
              UrbanFlood<span className="text-teal-400">AI</span>
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-emerald-400 text-[10px] font-black bg-emerald-950/50 px-3 py-1.5 rounded-full border border-emerald-900/50 uppercase tracking-widest shadow-sm">
                <ShieldCheck size={14} />
                Verified Insights
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-700 shadow-inner">
                SDG
            </div>
        </div>
      </div>
    </header>
  );
};