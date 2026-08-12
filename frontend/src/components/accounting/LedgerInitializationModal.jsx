import React from 'react';
import { 
    X, 
    BookOpen, 
    History,
    FileText,
    CheckCircle2,
    DollarSign,
    TrendingUp
} from 'lucide-react';

const LedgerInitializationModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    const ledgerEntries = [
        { name: 'Cash in Hand', balance: '45,000', status: 'ACTIVE' },
        { name: 'HDFC Bank A/c', balance: '655,000', status: 'ACTIVE' },
        { name: 'General Fund', balance: '500,000', status: 'ACTIVE' },
        { name: 'Utility Expenses', balance: '12,400', status: 'ACTIVE' }
    ];

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 relative border border-slate-100">
                
                {/* Header Section */}
                <div className="p-10 pb-6 flex items-start justify-between">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-emerald-500 rounded-[28px] flex items-center justify-center shadow-xl shadow-emerald-100/50">
                            <BookOpen className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Module Initialization</span>
                                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Ledger</span>
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none uppercase">Ledger Accounts</h2>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all shadow-sm active:scale-95"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Subtitle */}
                <div className="px-10 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-6 bg-emerald-100 rounded-full"></div>
                        <p className="text-slate-500 font-medium italic tracking-wide">View detailed transaction history by account.</p>
                    </div>
                </div>

                {/* Ledger Entries List */}
                <div className="px-10 pb-10 space-y-4">
                    {ledgerEntries.map((entry, i) => (
                        <div key={i} className="bg-emerald-50/20 p-6 rounded-[32px] border border-slate-50 hover:bg-white hover:shadow-xl hover:border-emerald-100 transition-all cursor-pointer group flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm border border-emerald-50 group-hover:scale-110 transition-transform">
                                    <BookOpen size={20} />
                                </div>
                                <div>
                                    <h4 className="text-base font-black text-slate-900 group-hover:text-emerald-600 transition-colors">{entry.name}</h4>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{entry.status}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-black text-slate-900">₹{entry.balance}</p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Current Balance</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer Bar */}
                <div className="bg-slate-50/50 p-8 px-10 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                        <History size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Last Sync: Just Now</span>
                    </div>
                    <button 
                        onClick={onClose}
                        className="px-10 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm"
                    >
                        Close Preview
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LedgerInitializationModal;
