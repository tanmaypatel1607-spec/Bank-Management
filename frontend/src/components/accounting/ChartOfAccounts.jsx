import React from 'react';
import { Settings2, Plus, ShieldCheck } from 'lucide-react';

const ChartOfAccounts = ({ accounts, getAccountBalance }) => {
    return (
        <div className="animate-in fade-in duration-1000">
            <div className="bg-white rounded-[48px] border border-slate-100 shadow-2xl overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] border-b border-slate-100">
                            <th className="px-10 py-8">Account Details</th>
                            <th className="px-10 py-8">Category</th>
                            <th className="px-10 py-8 text-right">Balance (₹)</th>
                            <th className="px-10 py-8 text-center">Protocol Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {['Asset', 'Income', 'Expense'].map(type => (
                            <React.Fragment key={type}>
                                <tr className="bg-[#0b0e14]">
                                    <td colSpan={4} className="px-10 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                            <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">{type} Grouping</span>
                                        </div>
                                    </td>
                                </tr>
                                {accounts.filter(a => a.type === type && !a.parentId).map(acc => (
                                    <React.Fragment key={acc.id}>
                                        <tr className="group hover:bg-slate-50/50 transition-all cursor-pointer">
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-6">
                                                    <span className="w-12 text-xs font-black text-slate-300 tracking-tighter">{acc.code}</span>
                                                    <span className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase">{acc.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                                    type === 'Asset' ? 'bg-indigo-50 text-indigo-600' :
                                                    type === 'Income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                                                }`}>{type}</span>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <span className="text-lg font-black text-slate-900">₹{getAccountBalance(acc.id).toLocaleString()}</span>
                                            </td>
                                            <td className="px-10 py-6 text-center">
                                                <div className="inline-flex items-center gap-2">
                                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:text-indigo-500 transition-all"><Settings2 size={18}/></div>
                                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:text-emerald-500 transition-all"><Plus size={18}/></div>
                                                </div>
                                            </td>
                                        </tr>
                                        {accounts.filter(sub => sub.parentId === acc.id).map(sub => (
                                            <tr key={sub.id} className="group hover:bg-slate-50/30 transition-all cursor-pointer">
                                                <td className="px-10 py-5 pl-24">
                                                    <div className="flex items-center gap-4 relative">
                                                        <div className="absolute left-[-24px] top-[-20px] bottom-1/2 w-[2px] bg-slate-100"></div>
                                                        <div className="absolute left-[-24px] bottom-1/2 w-4 h-[2px] bg-slate-100"></div>
                                                        <span className="text-[10px] font-black text-slate-200">{sub.code}</span>
                                                        <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 uppercase">{sub.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-5 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Sub-Account</td>
                                                <td className="px-10 py-5 text-right font-black text-slate-700">₹{getAccountBalance(sub.id).toLocaleString()}</td>
                                                <td className="px-10 py-5 text-center"><ShieldCheck className="inline text-slate-200 group-hover:text-indigo-400" size={16}/></td>
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ChartOfAccounts;
