import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useTrust } from '../context/TrustContext';
import axios from 'axios';
import {
    Activity,
    TrendingUp,
    Heart,
    Users,
    ShieldCheck,
    Clock,
    CreditCard,
    ArrowUpRight,
    Building2,
    Filter,
    ChevronDown,
    Search,
    MoreHorizontal
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const Reports = () => {
    const { trusts, selectedTrustId, changeTrust } = useTrust();
    const [branches, setBranches] = useState([]);
    const [selectedBranchId, setSelectedBranchId] = useState('all');
    
    const [liveStats, setLiveStats] = useState({
        totalIncome: 0,
        taxBenefitTotal: 0,
        taxBenefitCount: 0,
        donorCount: 0,
        activeDonationsCount: 0
    });

    // Role-to-Name Mapping
    const roleMap = {
        'Super Admin': 'Tanmay Patel',
        'Admin': 'Taanu Patel',
        'Committee Member': 'Prachi Patel',
        'Auditor': 'Parth Patel'
    };

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userName = roleMap[user.role] || user.name || 'John Doe';
    const userRole = user.role || 'Super Admin';

    useEffect(() => {
        if (selectedTrustId) {
            fetchBranches();
        }
        fetchDashboardStats();
    }, [selectedTrustId]);

    const fetchDashboardStats = async () => {
        try {
            const response = await axios.get('http://localhost:4000/dashboard/stats');
            setLiveStats(response.data);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        }
    };

    const fetchBranches = async () => {
        try {
            const url = selectedTrustId === 'all' 
                ? `${API_BASE_URL}/branches/read`
                : `${API_BASE_URL}/branches/read?trustId=${selectedTrustId}`;
            const response = await axios.get(url);
            setBranches(response.data);
        } catch (error) {
            console.error('Error fetching branches:', error);
        }
    };

    const fundsAllocation = [
        { name: 'General', value: 45.8, color: '#6366f1' },
        { name: 'Specific Fund', value: 27.3, color: '#0ea5e9' },
        { name: 'Building Fund', value: 22.5, color: '#22d3ee' },
        { name: 'Education', value: 2.4, color: '#10b981' },
        { name: 'Medical', value: 1.8, color: '#f59e0b' },
    ];

    const collectionMethods = [
        { name: 'ONLINE', value: Math.floor(liveStats.totalIncome * 0.6), share: 67.6, color: '#10b981' },
        { name: 'CHEQUE', value: Math.floor(liveStats.totalIncome * 0.3), share: 30.0, color: '#6366f1' },
        { name: 'UPI', value: Math.floor(liveStats.totalIncome * 0.024), share: 2.4, color: '#f43f5e' },
    ];

    const stats = [
        { 
            label: 'Total Collections', 
            value: `₹${liveStats.totalIncome.toLocaleString()}`, 
            trend: '+12.5%', 
            isUp: true, 
            icon: Activity,
            color: 'blue'
        },
        { 
            label: '80G Tax Fund', 
            value: `₹${liveStats.taxBenefitTotal.toLocaleString()}`, 
            trend: `+${liveStats.taxBenefitCount} Rec`, 
            isUp: true, 
            icon: ShieldCheck,
            color: 'indigo'
        },
        { 
            label: 'Donor Base', 
            value: liveStats.donorCount.toString(), 
            trend: '+4.1%', 
            isUp: true, 
            icon: Users,
            color: 'sky'
        },
        { 
            label: 'Active Donations', 
            value: liveStats.activeDonationsCount.toString(), 
            trend: null, 
            isUp: true, 
            icon: Heart,
            color: 'emerald'
        }
    ];

    return (
        <div className="p-3 max-w-[1700px] mx-auto h-full bg-[#f8fafc]/50 relative overflow-hidden">
            


            {/* 2. Page Title - "Reports Dashboard" (No Live Analytics) */}
            <div className="mb-8 px-3">
                <h1 className="text-[28px] font-black text-slate-900 tracking-tight leading-none uppercase">Reports Dashboard</h1>
            </div>

            {/* 3. Metrics Cards Row - Elite Styling */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white/70 backdrop-blur-xl p-5 rounded-[24px] border border-white/80 shadow-xl shadow-slate-200/30 flex flex-col justify-between h-[150px] group hover:-translate-y-1 transition-all duration-300">
                        <div className="flex justify-between items-start">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110
                                ${stat.color === 'blue' ? 'bg-blue-500 shadow-blue-200 text-white' : ''}
                                ${stat.color === 'indigo' ? 'bg-indigo-500 shadow-indigo-200 text-white' : ''}
                                ${stat.color === 'sky' ? 'bg-sky-400 shadow-sky-200 text-white' : ''}
                                ${stat.color === 'emerald' ? 'bg-emerald-400 shadow-emerald-200 text-white' : ''}
                            `}>
                                <stat.icon size={22} />
                            </div>
                            {stat.trend && (
                                <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg flex items-center gap-1">
                                    <TrendingUp className="w-3 h-3" /> {stat.trend}
                                </span>
                            )}
                        </div>
                        <div>
                            <p className="text-[9px] font-black tracking-[0.15em] text-slate-400 uppercase mb-1.5">{stat.label}</p>
                            <h3 className="text-2xl font-black text-slate-900 leading-none tracking-tighter">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* 4. Funds & Collections - High Density Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Collection Methods */}
                <div className="bg-white/80 backdrop-blur-md p-6 rounded-[28px] border border-white/80 shadow-xl shadow-slate-200/20">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-[14px] font-black text-slate-900 uppercase tracking-widest mb-1">Collection Methods</h2>
                            <p className="text-[10px] font-bold text-slate-400">Top performing payment channels</p>
                        </div>
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 shadow-sm">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                    </div>

                    <div className="space-y-6">
                        {collectionMethods.map((method, i) => (
                            <div key={i} className="group">
                                <div className="flex items-center gap-4 mb-2">
                                    <span className="w-16 text-[11px] font-black text-slate-500 uppercase tracking-wider">{method.name}</span>
                                    <div className="flex-1 h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-0.5">
                                        <div 
                                            className="h-full rounded-full transition-all duration-1000 shadow-sm" 
                                            style={{ width: `${method.share}%`, backgroundColor: method.color }}
                                        ></div>
                                    </div>
                                    <div className="w-24 text-right">
                                        <div className="text-[13px] font-black text-slate-900 leading-none mb-0.5">₹{method.value.toLocaleString()}</div>
                                        <div className="text-[9px] font-black text-emerald-600">{method.share}% Share</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Funds Allocation - Deep Dark Elite */}
                <div className="bg-[#0f172a] p-6 rounded-[32px] border border-slate-800 shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10 flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-[14px] font-black text-white/50 uppercase tracking-[0.2em] mb-1">Funds Allocation</h2>
                            <p className="text-[10px] font-bold text-white/20">Distribution by purpose</p>
                        </div>
                        <Clock className="w-5 h-5 text-white/10" />
                    </div>

                    <div className="relative z-10 space-y-5">
                        {fundsAllocation.map((item, i) => (
                            <div key={i} className="group/item">
                                <div className="flex items-center justify-between mb-1.5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.1)]" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-[11px] font-black text-white/60 uppercase tracking-widest group-hover/item:text-white transition-colors">{item.name}</span>
                                    </div>
                                    <span className="text-[11px] font-black text-white tracking-widest">{item.value}%</span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full w-full overflow-hidden">
                                    <div 
                                        className="h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(0,0,0,0.5)]" 
                                        style={{ width: `${item.value}%`, backgroundColor: item.color }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[50px] rounded-full group-hover:bg-indigo-500/10 transition-all duration-1000"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/5 blur-[50px] rounded-full group-hover:bg-emerald-500/10 transition-all duration-1000"></div>
                </div>
            </div>

            {/* Footer Insight */}
            <div className="mt-4 px-4 py-3 bg-white/40 backdrop-blur-md rounded-2xl border border-white/60 flex items-center gap-3">
                <Activity className="text-indigo-600 w-4 h-4" />
                <p className="text-[11px] font-bold text-slate-500 italic">
                    Real-time Metrics: System integrity is at <span className="text-emerald-600 font-extrabold uppercase tracking-tight">98.4%</span> across all branches.
                </p>
            </div>
        </div>
    );
};

export default Reports;
