import React from 'react';
import { ShieldCheck } from 'lucide-react';

const JournalEntries = ({ transactions, accounts }) => {
    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-5 duration-700">
            <div className="bg-white rounded-[48px] border border-slate-100 shadow-xl overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50/50">
                        <tr className="text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">
                            <th className="px-10 py-6">Reference</th>
                            <th className="px-10 py-6">Date</th>
                            <th className="px-10 py-6">Account Particulars</th>
                            <th className="px-10 py-6 text-right">Debit</th>
                            <th className="px-10 py-6 text-right">Credit</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {transactions.map(tx => (
                            <React.Fragment key={tx.id}>
                                <tr className="bg-indigo-50/10">
                                    <td className="px-10 py-5 font-black text-indigo-600">{tx.ref}</td>
                                    <td className="px-10 py-5 text-sm font-bold text-slate-900">{tx.date}</td>
                                    <td className="px-10 py-5 text-sm font-medium text-slate-600">{tx.description}</td>
                                    <td colSpan={2} className="px-10 py-5 text-right"><ShieldCheck className="inline text-blue-500 ml-auto" size={18} /></td>
                                </tr>
                                {tx.lines.map((line, idx) => (
                                    <tr key={`${tx.id}-${idx}`} className="hover:bg-slate-50/30">
                                        <td colSpan={2}></td>
                                        <td className="px-10 py-4 text-sm font-bold text-slate-800">{accounts.find(a => a.id === line.accountId)?.name}</td>
                                        <td className="px-10 py-4 text-right font-black text-sm">{line.debit > 0 ? `₹${line.debit.toLocaleString()}` : ''}</td>
                                        <td className="px-10 py-4 text-right font-black text-sm">{line.credit > 0 ? `₹${line.credit.toLocaleString()}` : ''}</td>
                                    </tr>
                                ))}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default JournalEntries;
