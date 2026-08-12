import React from 'react';
import { Table, BarChart3, PieChart } from 'lucide-react';

const ReportSuite = ({ activeReport, setActiveReport, fiscalYear, accounts, getAccountBalance, reportingData }) => {
    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            <div className="flex bg-white p-2 rounded-[32px] border border-slate-100 shadow-sm max-w-fit mx-auto">
                {[
                    { id: 'trial_balance', label: 'Trial Balance', icon: Table },
                    { id: 'pnl', label: 'Profit & Loss', icon: BarChart3 },
                    { id: 'balance_sheet', label: 'Balance Sheet', icon: PieChart }
                ].map(tab => (
                    <button key={tab.id} onClick={() => setActiveReport(tab.id)} className={`px-10 py-4 rounded-[28px] flex items-center gap-3 text-sm font-black transition-all ${activeReport === tab.id ? 'bg-[#0b0e14] text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}>
                        <tab.icon size={18} /> {tab.label.toUpperCase()}
                    </button>
                ))}
            </div>

            <div className="bg-white p-12 rounded-[48px] border border-slate-100 shadow-2xl max-w-5xl mx-auto">
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">{activeReport.replace('_', ' ')}</h2>
                    <p className="text-slate-400 font-bold tracking-[0.4em] uppercase text-[10px]">Financial Period: {fiscalYear}</p>
                </div>

                {activeReport === 'trial_balance' && (
                    <table className="w-full">
                        <thead className="border-b-2 border-slate-900">
                            <tr className="text-left text-xs font-black uppercase tracking-widest text-slate-400">
                                <th className="py-6">Particulars</th>
                                <th className="py-6 text-right">Debit (₹)</th>
                                <th className="py-6 text-right">Credit (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 font-medium">
                            {accounts.map(acc => {
                                const bal = getAccountBalance(acc.id);
                                const isDebitType = acc.type === 'Asset' || acc.type === 'Expense';
                                return (
                                    <tr key={acc.id} className="hover:bg-slate-50">
                                        <td className="py-5 font-bold text-slate-800">{acc.name}</td>
                                        <td className="py-5 text-right font-black">{isDebitType ? bal.toLocaleString() : ''}</td>
                                        <td className="py-5 text-right font-black">{!isDebitType ? bal.toLocaleString() : ''}</td>
                                    </tr>
                                );
                            })}
                            <tr className="border-t-2 border-slate-900 font-black text-lg">
                                <td className="py-8">TOTAL</td>
                                <td className="py-8 text-right">₹{accounts.reduce((sum, a) => sum + (['Asset', 'Expense'].includes(a.type) ? getAccountBalance(a.id) : 0), 0).toLocaleString()}</td>
                                <td className="py-8 text-right">₹{accounts.reduce((sum, a) => sum + (!['Asset', 'Expense'].includes(a.type) ? getAccountBalance(a.id) : 0), 0).toLocaleString()}</td>
                            </tr>
                        </tbody>
                    </table>
                )}

                {activeReport === 'pnl' && (
                    <div className="space-y-10">
                        <div>
                            <h4 className="text-lg font-black text-indigo-600 mb-6 border-b border-indigo-50 pb-2 uppercase">Revenue Receipts</h4>
                            <div className="space-y-4">
                                {accounts.filter(a => a.type === 'Income').map(acc => (
                                    <div key={acc.id} className="flex justify-between items-center px-4"><span className="font-bold text-slate-600">{acc.name}</span><span className="font-black text-slate-900">₹{getAccountBalance(acc.id).toLocaleString()}</span></div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-lg font-black text-rose-600 mb-6 border-b border-rose-50 pb-2 uppercase">Direct Expenditure</h4>
                            <div className="space-y-4">
                                {accounts.filter(a => a.type === 'Expense').map(acc => (
                                    <div key={acc.id} className="flex justify-between items-center px-4"><span className="font-bold text-slate-600">{acc.name}</span><span className="font-black text-slate-900">(₹{getAccountBalance(acc.id).toLocaleString()})</span></div>
                                ))}
                            </div>
                        </div>
                        <div className="pt-10 border-t-2 border-slate-900 flex justify-between items-center">
                            <span className="text-2xl font-black text-slate-900">NET CLOSING BALANCE</span>
                            <span className={`text-3xl font-black ${reportingData.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>₹{reportingData.netProfit.toLocaleString()}</span>
                        </div>
                    </div>
                )}

                {activeReport === 'balance_sheet' && (() => {
                    const liabilitiesEquity = accounts.filter(a => ['Liability', 'Equity'].includes(a.type));
                    const assets = accounts.filter(a => a.type === 'Asset');
                    const totalLiabEq = liabilitiesEquity.reduce((sum, a) => sum + getAccountBalance(a.id), 0) + reportingData.netProfit;
                    const totalAssets = assets.reduce((sum, a) => sum + getAccountBalance(a.id), 0);
                    
                    return (
                        <div className="animate-in fade-in duration-500">
                            <div className="flex flex-col md:flex-row gap-12">
                                {/* Left Side: Liabilities & Equity (Credits) */}
                                <div className="flex-1 border-r-0 md:border-r-2 border-slate-100 md:pr-12">
                                    <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-widest border-b-2 border-rose-100 pb-4 flex justify-between">
                                        <span>Liabilities & Corpus</span>
                                        <span className="text-slate-400 text-sm font-bold">(Credit)</span>
                                    </h3>
                                    <div className="space-y-5 font-medium mb-10">
                                        {liabilitiesEquity.map(acc => (
                                            <div key={acc.id} className="flex justify-between items-center group">
                                                <span className="font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{acc.name}</span>
                                                <span className="font-black text-slate-800">₹{getAccountBalance(acc.id).toLocaleString()}</span>
                                            </div>
                                        ))}
                                        {reportingData.netProfit !== 0 && (
                                            <div className="flex justify-between items-center text-indigo-600 bg-indigo-50/50 p-4 rounded-2xl">
                                                <span className="font-bold">Add: Net Profit</span>
                                                <span className="font-black">₹{reportingData.netProfit.toLocaleString()}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Right Side: Assets (Debits) */}
                                <div className="flex-1 md:pl-2">
                                    <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-widest border-b-2 border-emerald-100 pb-4 flex justify-between">
                                        <span>Assets & Properties</span>
                                        <span className="text-slate-400 text-sm font-bold">(Debit)</span>
                                    </h3>
                                    <div className="space-y-5 font-medium mb-10">
                                        {assets.map(acc => (
                                            <div key={acc.id} className="flex justify-between items-center group">
                                                <span className="font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{acc.name}</span>
                                                <span className="font-black text-slate-800">₹{getAccountBalance(acc.id).toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Matching Totals Row */}
                            <div className="pt-8 border-t-4 border-slate-900 flex flex-col md:flex-row gap-12 font-black text-2xl mt-4 bg-slate-50 p-6 rounded-3xl">
                                <div className="flex-1 flex justify-between md:pr-12 md:border-r-2 border-slate-200">
                                    <span className="text-slate-500 uppercase tracking-widest text-lg mt-1">Total</span>
                                    <span className="text-rose-600">₹{totalLiabEq.toLocaleString()}</span>
                                </div>
                                <div className="flex-1 flex justify-between md:pl-2">
                                    <span className="text-slate-500 uppercase tracking-widest text-lg mt-1">Total</span>
                                    <span className="text-emerald-600">₹{totalAssets.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    );
                })()}
            </div>
        </div>
    );
};

export default ReportSuite;
