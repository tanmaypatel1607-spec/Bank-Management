import React from 'react';
import {
    BarChart2,
    Filter,
    Calendar,
    Download,
    FileText,
    ArrowRightLeft,
    PieChart as PieChartIcon,
    Wallet,
    Layers,
    UserCircle,
    CopyCheck,
    TrendingUp,
    TrendingDown,
    Activity
} from 'lucide-react';

const FinancialReports = () => {
    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            
            {/* Header Section */}
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                        <BarChart2 className="text-white w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Financial Reports</h1>
                        <p className="text-slate-500 font-medium mt-1">Comprehensive financial analysis and statement generation.</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    {/* Trust Selector Dropdown Placeholder */}
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                        <Filter className="w-4 h-4 text-slate-400" />
                        Pratham Education Foundation
                        <span className="ml-1 text-slate-400">▼</span>
                    </button>
                    
                    {/* Date Range Picker Placeholder */}
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-500 hover:bg-slate-50 transition-colors font-medium">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        mm/dd/yyyy <span className="mx-1 text-slate-300">/</span> mm/dd/yyyy
                        <Calendar className="w-4 h-4 text-slate-400 ml-1" />
                    </button>

                    <button className="p-2 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 transition-colors">
                        <Download className="w-5 h-5" />
                    </button>
                    
                    <button className="p-2 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 transition-colors">
                        <FileText className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Secondary Navigation Pills */}
            <div className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-sm transition-colors whitespace-nowrap">
                    <ArrowRightLeft className="w-4 h-4" />
                    Income & Expenditure
                </button>
                <button className="flex items-center gap-2 px-5 py-2.5 text-slate-500 hover:bg-slate-50 rounded-xl font-bold text-sm transition-colors whitespace-nowrap">
                    <FileText className="w-4 h-4 text-slate-400" />
                    Balance Sheet
                </button>
                <button className="flex items-center gap-2 px-5 py-2.5 text-slate-500 hover:bg-slate-50 rounded-xl font-bold text-sm transition-colors whitespace-nowrap">
                    <Wallet className="w-4 h-4 text-slate-400" />
                    Receipt & Payment
                </button>
                <button className="flex items-center gap-2 px-5 py-2.5 text-slate-500 hover:bg-slate-50 rounded-xl font-bold text-sm transition-colors whitespace-nowrap">
                    <Layers className="w-4 h-4 text-slate-400" />
                    Fund-wise
                </button>
                <button className="flex items-center gap-2 px-5 py-2.5 text-slate-500 hover:bg-slate-50 rounded-xl font-bold text-sm transition-colors whitespace-nowrap">
                    <UserCircle className="w-4 h-4 text-slate-400" />
                    Donor-wise
                </button>
                <button className="flex items-center gap-2 px-5 py-2.5 text-slate-500 hover:bg-slate-50 rounded-xl font-bold text-sm transition-colors whitespace-nowrap">
                    <PieChartIcon className="w-4 h-4 text-slate-400" />
                    Summaries
                </button>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Income */}
                <div className="bg-indigo-50/50 p-6 rounded-[20px] shadow-sm border border-indigo-100 flex flex-col justify-center h-[120px]">
                    <p className="text-[11px] font-bold tracking-widest text-indigo-600 uppercase mb-2">Total Income</p>
                    <h3 className="text-3xl font-black text-slate-800 leading-none">₹1,742,000</h3>
                </div>

                {/* Total Expenditure */}
                <div className="bg-rose-50/50 p-6 rounded-[20px] shadow-sm border border-rose-100 flex flex-col justify-center h-[120px]">
                    <p className="text-[11px] font-bold tracking-widest text-rose-500 uppercase mb-2">Total Expenditure</p>
                    <h3 className="text-3xl font-black text-slate-800 leading-none">₹0</h3>
                </div>

                {/* Net Surplus / Deficit */}
                <div className="bg-emerald-50/50 p-6 rounded-[20px] shadow-sm border border-emerald-100 flex flex-col justify-center h-[120px]">
                    <p className="text-[11px] font-bold tracking-widest text-emerald-600 uppercase mb-2">Net Surplus / Deficit</p>
                    <h3 className="text-3xl font-black text-emerald-600 leading-none">₹1,742,000</h3>
                </div>
            </div>

            {/* Two Column Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Income Breakdown */}
                <div className="bg-white p-8 rounded-[24px] shadow-sm border border-slate-100 min-h-[400px]">
                    <div className="flex items-center gap-2 mb-8">
                        <TrendingUp className="w-5 h-5 text-indigo-500" />
                        <h2 className="text-[15px] font-bold text-slate-800">Income Breakdown</h2>
                    </div>
                    
                    <div className="space-y-6">
                        <div className="flex justify-between items-center py-2 border-b border-slate-50/80">
                            <span className="text-[14px] font-medium text-slate-600">Specific Fund</span>
                            <span className="text-[14px] font-bold text-slate-900">₹500,000</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50/80">
                            <span className="text-[14px] font-medium text-slate-600">General</span>
                            <span className="text-[14px] font-bold text-slate-900">₹840,000</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50/80">
                            <span className="text-[14px] font-medium text-slate-600">Building Fund</span>
                            <span className="text-[14px] font-bold text-slate-900">₹400,000</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50/80">
                            <span className="text-[14px] font-medium text-slate-600">Donation</span>
                            <span className="text-[14px] font-bold text-slate-900">₹1,000</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50/80">
                            <span className="text-[14px] font-medium text-slate-600">Interest</span>
                            <span className="text-[14px] font-bold text-slate-900">₹1,000</span>
                        </div>
                    </div>
                </div>

                {/* Expenditure Breakdown */}
                <div className="bg-white p-8 rounded-[24px] shadow-sm border border-slate-100 min-h-[400px]">
                    <div className="flex items-center gap-2 mb-8">
                        <TrendingDown className="w-5 h-5 text-rose-500" />
                        <h2 className="text-[15px] font-bold text-slate-800">Expenditure Breakdown</h2>
                    </div>
                    
                    {/* Empty Space as requested / shown in screenshot */}
                    <div className="w-full h-full min-h-[250px] flex items-center justify-center text-slate-400 text-sm font-medium">
                        {/* Intentionally left blank to match screenshot */}
                    </div>
                </div>

            </div>

        </div>
    );
};

export default FinancialReports;
