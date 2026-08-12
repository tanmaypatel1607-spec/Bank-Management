import React from 'react';
import { ChevronRight } from 'lucide-react';

const AccountingDashboard = ({ reportingData, featureCards, navigate, onInitialize }) => {
    return (
        <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2 duration-500">
                {[
                    { label: 'Total Assets', val: reportingData.assets, color: 'indigo', icon: featureCards.find(c=>c.id==='chart').icon }, 
                    { label: 'Total Income', val: reportingData.income, color: 'emerald', icon: featureCards.find(c=>c.id==='reports').icon }, 
                    { label: 'Net Profit', val: reportingData.netProfit, color: 'blue', icon: featureCards.find(c=>c.id==='reports').icon },
                ].map((s, i) => {
                    const Icon = s.icon;
                    return (
                        <div key={i} className="bg-white p-8 rounded-[40px] border border-slate-50 shadow-sm hover:shadow-xl transition-all duration-700 group">
                            <div className={`w-12 h-12 bg-slate-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 shadow-sm`}><Icon size={22}/></div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
                            <p className="text-2xl font-black text-slate-900 tracking-tight">₹{s.val.toLocaleString()}</p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featureCards.map((card) => (
                    <div key={card.id} onClick={() => navigate(`/accounting/${card.id}`)} className="group bg-white p-10 rounded-[56px] border border-slate-100 hover:border-indigo-100 transition-all duration-500 hover:shadow-2xl cursor-pointer flex flex-col h-full overflow-hidden relative">
                        <div className={`absolute top-0 right-0 w-32 h-32 ${card.bgColor} rounded-bl-[100px] -mr-8 -mt-8 opacity-40 group-hover:scale-150 transition-all duration-700`}></div>
                        <div className={`w-16 h-16 ${card.iconColor} rounded-[28px] flex items-center justify-center mb-6 relative z-10 shadow-lg shadow-current/10 group-hover:rotate-6 transition-all`}><card.icon size={28} className="text-white" /></div>
                        <h3 className="text-lg font-black text-slate-900 mb-2 tracking-tight group-hover:text-indigo-600 transition-colors uppercase">{card.title}</h3>
                        
                        <div 
                            onClick={(e) => {
                                if (onInitialize) {
                                    e.stopPropagation();
                                    onInitialize(card.id);
                                }
                            }}
                            className="mt-auto flex items-center justify-between p-2 pl-6 bg-slate-50 group-hover:bg-indigo-600 rounded-[28px] transition-all"
                        >
                            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white">Initialize</span>
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-900 group-hover:text-indigo-600 shadow-sm"><ChevronRight size={22} /></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AccountingDashboard;
