import React from 'react';
import { 
    X, 
    Layers, 
    Plus, 
    History,
    TrendingUp,
    ShieldCheck,
    Wallet,
    ArrowUpRight
} from 'lucide-react';

const COAInitializationModal = ({ isOpen, onClose, counts }) => {
    if (!isOpen) return null;

    const categories = [
        { 
            title: 'Assets', 
            count: counts?.assets || '12 A/cs', 
            sub: 'Current Assets, Fixed Assets, Investments',
            color: 'indigo'
        },
        { 
            title: 'Liabilities', 
            count: counts?.liabilities || '8 A/cs', 
            sub: 'Current Liabilities, Long Term Loans',
            color: 'emerald'
        },
        { 
            title: 'Equity', 
            count: counts?.equity || '4 A/cs', 
            sub: 'Capital Account, Reserves & Surplus',
            color: 'purple'
        },
        { 
            title: 'Income', 
            count: counts?.income || '6 A/cs', 
            sub: 'Direct Incomes, Indirect Incomes',
            color: 'blue'
        },
        { 
            title: 'Expenses', 
            count: counts?.expenses || '15 A/cs', 
            sub: 'Direct Expenses, Administrative Expenses',
            color: 'amber'
        }
    ];

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 relative border border-slate-100">
                {/* Header */}
                <div className="p-10 pb-6 flex items-start justify-between">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-indigo-600 rounded-[28px] flex items-center justify-center shadow-xl shadow-indigo-100/50">
                            <Layers className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Module Initialization</span>
                                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">COA</span>
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none uppercase">Chart of Accounts</h2>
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
                <div className="px-10 mb-10">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-6 bg-indigo-100 rounded-full"></div>
                        <p className="text-slate-500 font-medium italic tracking-wide">Define and manage your accounts structure.</p>
                    </div>
                </div>

                {/* Categories Grid */}
                <div className="px-10 pb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {categories.map((cat, i) => (
                        <div key={i} className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100 hover:bg-white hover:shadow-xl hover:border-white transition-all cursor-pointer group">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-lg font-black text-slate-800">{cat.title}</h3>
                                <div className={`px-3 py-1 bg-${cat.color}-50 text-${cat.color}-600 rounded-lg text-[10px] font-black uppercase tracking-widest`}>
                                    {cat.count}
                                </div>
                            </div>
                            <p className="text-[11px] font-bold text-slate-400 tracking-wide line-clamp-1">{cat.sub}</p>
                        </div>
                    ))}
                </div>

                {/* Action Button */}
                <div className="px-10 pb-12">
                    <button className="w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-xl shadow-2xl shadow-indigo-200 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
                        <Plus size={24} strokeWidth={3} />
                        Add New Account
                    </button>
                </div>

                {/* Footer Bar */}
                <div className="bg-slate-50/50 p-8 px-10 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                        <History size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Last Sync: Just Now</span>
                    </div>
                    <button 
                        onClick={onClose}
                        className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm"
                    >
                        Close Preview
                    </button>
                </div>
            </div>
        </div>
    );
};

export default COAInitializationModal;
