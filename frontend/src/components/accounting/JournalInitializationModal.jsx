import React from 'react';
import { 
    X, 
    FileEdit, 
    History,
    FileText,
    CheckCircle2,
    Plus,
    AlertCircle,
    ArrowUpRight
} from 'lucide-react';

const JournalInitializationModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    const journalEntries = [
        { id: 'JV-001', date: '2024-03-20', name: 'Opening Balance Entry', amount: '700,000' },
        { id: 'JV-002', date: '2024-03-21', name: 'Bank to Cash Transfer', amount: '10,000' }
    ];

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 relative border border-slate-100">
                
                {/* Header Section */}
                <div className="p-10 pb-6 flex items-start justify-between">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-orange-500 rounded-[28px] flex items-center justify-center shadow-xl shadow-orange-100/50">
                            <FileEdit className="text-white w-8 h-8" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Module Initialization</span>
                                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Journal</span>
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none uppercase">Journal Entries</h2>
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
                <div className="px-10 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-6 bg-orange-100 rounded-full"></div>
                        <p className="text-slate-500 font-medium italic tracking-wide">Record and manage manual journal transactions.</p>
                    </div>
                </div>

                {/* Information Callout */}
                <div className="px-10 mb-8">
                    <div className="bg-orange-50 p-6 rounded-[24px] border border-orange-100/50 flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-500 shadow-sm">
                            <AlertCircle size={20} />
                        </div>
                        <p className="text-xs font-black text-orange-700 uppercase tracking-widest leading-relaxed">
                            Manual entries are used for adjustments and opening balances.
                        </p>
                    </div>
                </div>

                {/* Journal List */}
                <div className="px-10 pb-6 space-y-4">
                    {journalEntries.map((entry, i) => (
                        <div key={i} className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100 hover:bg-white hover:shadow-xl transition-all cursor-pointer group flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-1.5 h-12 bg-orange-200 rounded-full group-hover:bg-orange-500 transition-colors"></div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{entry.id}</span>
                                        <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{entry.date}</span>
                                    </div>
                                    <h4 className="text-base font-black text-slate-900 group-hover:text-orange-600 transition-colors uppercase tracking-tight">{entry.name}</h4>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-black text-slate-900">₹{entry.amount}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Dashed Action Button */}
                <div className="px-10 pb-12">
                    <button className="w-full py-5 border-2 border-dashed border-slate-200 rounded-[28px] text-slate-400 font-black text-xs uppercase tracking-widest hover:bg-slate-50 hover:border-orange-200 hover:text-orange-500 transition-all flex items-center justify-center gap-3">
                        New Journal Voucher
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
                        className="px-10 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm"
                    >
                        Close Preview
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JournalInitializationModal;
