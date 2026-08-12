import React from 'react';
import { Lock, CheckCircle2 } from 'lucide-react';

const PeriodClosing = ({ handleClosing, isYearLocked, fiscalYear }) => {
    return (
        <div className="max-w-2xl mx-auto py-12 animate-in fade-in zoom-in duration-700 text-center">
            <div className="inline-flex w-32 h-32 bg-indigo-50 text-indigo-600 rounded-[48px] items-center justify-center mb-10 shadow-xl"><Lock size={48}/></div>
            <h2 className="text-3xl font-black text-slate-900 mb-4 uppercase">Period End Protocol</h2>
            <p className="text-slate-500 mb-12 uppercase font-black text-xs tracking-widest">Lock transactions for {fiscalYear}</p>
            <button onClick={handleClosing} disabled={isYearLocked} className="w-full py-6 bg-[#0b0e14] text-white rounded-[32px] font-black text-xl shadow-2xl hover:bg-slate-800 transition-all disabled:opacity-50 uppercase">
                {isYearLocked ? 'Period Locked' : 'Finalize Financial Period'}
            </button>
            {isYearLocked && <p className="mt-4 text-emerald-600 font-bold flex items-center justify-center gap-2"><CheckCircle2 size={18}/> Financial Period Locked Successfully</p>}
        </div>
    );
};

export default PeriodClosing;
