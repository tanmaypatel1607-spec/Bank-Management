import React from 'react';
import { X, BarChart3, FileText, ArrowUpRight, History } from 'lucide-react';

const ReportsInitializationModal = ({ isOpen, onClose, onSelectReport }) => {
  if (!isOpen) return null;

  const reports = [
    { title: 'Trial Balance', id: 'trial_balance' },
    { title: 'Profit & Loss Statement', id: 'pnl' },
    { title: 'Balance Sheet', id: 'balance_sheet' },
    { title: 'Cash Flow Statement', id: 'cashflow' },
    { title: 'Account Reconciliation', id: 'recon' }
  ];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 border border-white/20">
        
        {/* Header */}
        <div className="p-10 pb-6 flex items-start justify-between">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-[#3b82f6] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100">
              <BarChart3 className="text-white w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black text-[#7c4dff] uppercase tracking-[0.2em]">Module Initialization</span>
                <span className="text-[10px] text-slate-300">•</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Reports</span>
              </div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">Report Suite</h3>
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
            Access trial balance, P&L, and balance sheets.
          </p>
        </div>

        {/* Content Body */}
        <div className="px-10 pb-10">
          <div className="space-y-4 max-h-[400px] pr-2 overflow-y-auto custom-scrollbar">
            {reports.map((report, i) => (
              <div 
                key={report.id} 
                onClick={() => onSelectReport && onSelectReport(report.id)}
                className="flex items-center justify-between p-6 bg-white border border-slate-100 rounded-[28px] group hover:border-blue-100 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <FileText size={20} />
                  </div>
                  <span className="text-lg font-black text-slate-700 group-hover:text-slate-900 transition-colors">
                    {report.title}
                  </span>
                </div>
                <ArrowUpRight size={20} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
              </div>
            ))}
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

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};

export default ReportsInitializationModal;
