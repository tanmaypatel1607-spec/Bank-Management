import React from 'react';
import { X, Lock, CheckCircle2, History } from 'lucide-react';

const PeriodClosingInitializationModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 border border-white/20">
        
        {/* Header */}
        <div className="p-10 pb-6 flex items-start justify-between">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-[#ff4d6d] rounded-2xl flex items-center justify-center shadow-lg shadow-rose-200">
              <Lock className="text-white w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black text-[#7c4dff] uppercase tracking-[0.2em]">Module Initialization</span>
                <span className="text-[10px] text-slate-300">•</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Period</span>
              </div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">Period Closing</h3>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        {/* Description */}
        <div className="px-10 mb-8 flex items-center gap-3">
          <div className="w-1 h-6 bg-slate-100 rounded-full"></div>
          <p className="text-slate-500 font-medium italic text-sm tracking-wide">
            Lock accounting periods and manage fiscal years.
          </p>
        </div>

        {/* Content Body */}
        <div className="px-10 space-y-8 pb-10">
          
          {/* Active Period Banner */}
          <div className="relative bg-[#fff5f6] border border-rose-100/50 rounded-[32px] p-10 text-center overflow-hidden">
            <div className="absolute top-6 right-6">
              <span className="bg-[#4ade80] text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                Active Period
              </span>
            </div>
            <h4 className="text-5xl font-black text-slate-900 mb-2 tracking-tighter">2023-24</h4>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em]">
              01 Apr 2023 — 31 Mar 2024
            </p>
          </div>

          {/* Recently Closed Section */}
          <div className="space-y-4">
            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">Recently Closed</h5>
            
            <div className="space-y-3">
              {[
                { year: '2022-23', status: '(CLOSED)' },
                { year: '2021-22', status: '(CLOSED)' }
              ].map((period, i) => (
                <div key={period.year} className="flex items-center justify-between p-6 bg-slate-50/50 border border-slate-100/50 rounded-2xl group hover:bg-slate-50 transition-all cursor-default">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-bold tracking-tight text-sm">
                      {period.year} <span className="text-slate-300 ml-1">{period.status}</span>
                    </span>
                  </div>
                  <CheckCircle2 size={18} className="text-emerald-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400">
            <History size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Last Sync: Just Now</span>
          </div>
          
          <button 
            onClick={onClose}
            className="px-8 py-4 bg-white border border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};

export default PeriodClosingInitializationModal;
