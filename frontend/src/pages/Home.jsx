import React from 'react';
import { useTrust } from '../context/TrustContext';
import {
    TrendingUp,
    TrendingDown,
    Users as UsersIcon,
    ArrowUpRight,
    ChevronDown,
    MoreHorizontal,
    Plus,
    Filter,
    Search,
    Globe,
    CreditCard,
    Wallet,
    GitBranch
} from 'lucide-react';
import { 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import axios from 'axios';

const Home = () => {
    const { trusts, selectedTrustId, changeTrust } = useTrust();
    
    const [liveStats, setLiveStats] = React.useState({
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0,
        donorCount: 0,
        monthlyStats: [],
        donorInsights: { total: 0, active: 0, lapsed: 0, new: 0 },
        recentTransactions: []
    });
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        fetchDashboardStats();
    }, [selectedTrustId]);

    const fetchDashboardStats = async () => {
        try {
            const response = await axios.get(`http://localhost:4000/dashboard/stats?trustId=${selectedTrustId}`);
            setLiveStats(response.data);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    // Role-to-Name Mapping
    const roleMap = {
        'Super Admin': 'Tanmay Patel',
        'Admin': 'Taanu Patel',
        'Committee Member': 'Prachi Patel',
        'Auditor': 'Parth Patel'
    };

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userName = roleMap[user.role] || user.name || 'John Doe';

    // Format currency to L/k
    const formatCurrency = (val) => {
        if (Math.abs(val) >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
        if (Math.abs(val) >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
        return `₹${val}`;
    };

    const incomeExpenseData = liveStats.monthlyStats.length > 0 
        ? liveStats.monthlyStats.map(s => ({
            name: new Date(s.year, s.month - 1).toLocaleString('default', { month: 'short' }),
            income: s.income,
            expenses: s.expenses
        }))
        : [
            { name: 'Dec', income: 35000, expenses: 25000 },
            { name: 'Jan', income: 45000, expenses: 32000 },
            { name: 'Feb', income: 38000, expenses: 42000 },
            { name: 'Mar', income: 68000, expenses: 48000 },
            { name: 'Apr', income: 85000, expenses: 65000 },
        ];

    const donorSummaryData = [
        { name: 'ACTIVE', value: liveStats.donorInsights.active, color: '#6366f1' },
        { name: 'LAPSED', value: liveStats.donorInsights.lapsed, color: '#f43f5e' },
        { name: 'NEW', value: liveStats.donorInsights.new, color: '#10b981' },
    ];

    return (
        <div className="p-8 max-w-[1440px] mx-auto min-h-screen bg-[#fcfdfe] transform scale-[0.98] origin-top">
            {/* Dashboard Title & Status */}
            <div className="mb-10">
                <h1 className="text-5xl font-black text-slate-900 uppercase tracking-tighter mb-1 select-none">Dashboard</h1>
                <div className="flex items-center gap-3">
                    <p className="text-[13px] font-bold text-slate-500">Welcome Back, <span className="text-indigo-600 font-black">{userName}!</span></p>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-500/10">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[9px] font-black uppercase tracking-widest">API Systems: Healthy</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                {/* Total Income */}
                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Total Income</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tight">{formatCurrency(liveStats.totalIncome)}</h3>
                            <div className="px-1.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-600 text-[9px] font-black flex items-center gap-1">
                                <TrendingUp size={10} /> +12%
                            </div>
                        </div>
                    </div>
                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:rotate-12 transition-transform">
                            <TrendingUp size={28} />
                    </div>
                </div>

                {/* Total Expenses */}
                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Total Expenses</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tight">{formatCurrency(liveStats.totalExpenses)}</h3>
                            <div className="px-1.5 py-0.5 rounded-lg bg-rose-50 text-rose-600 text-[9px] font-black flex items-center gap-1">
                                <TrendingDown size={10} /> -8%
                            </div>
                        </div>
                    </div>
                    <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 group-hover:rotate-12 transition-transform">
                            <TrendingDown size={28} />
                    </div>
                </div>

                {/* Balance */}
                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Balance</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tight">{formatCurrency(liveStats.balance)}</h3>
                        </div>
                    </div>
                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                            <Wallet size={28} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Financial Performance */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-widest">Financial Performance</h3>
                                <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Monthly breakdown of inflows vs outflows</p>
                            </div>
                            <div className="flex gap-6 items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-600"></div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Burndown</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={incomeExpenseData}>
                                    <defs>
                                        <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', fontSize: '11px', fontWeight: 'bold' }} 
                                        formatter={(value) => [`₹${value.toLocaleString()}`, '']}
                                    />
                                    <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorInc)" />
                                    <Area type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} dy={10} />
                                    <YAxis hide />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Transaction Intelligence */}
                    <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 bg-indigo-600 rounded-[14px] flex items-center justify-center text-white shadow-xl shadow-indigo-600/20">
                                    <div className="flex gap-0.5">
                                        <div className="w-1 h-1 rounded-full bg-white"></div>
                                        <div className="w-1 h-1 rounded-full bg-white"></div>
                                        <div className="w-1 h-1 rounded-full bg-white"></div>
                                    </div>
                                </div>
                                <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-widest">Transaction Intelligence</h3>
                            </div>
                            <button className="px-5 py-2.5 bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-100">Audit Logs</button>
                        </div>
                        <div className="p-4">
                            {liveStats.recentTransactions.map((tx, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-[24px] hover:bg-slate-50 group transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="text-[11px] font-black text-slate-300 w-12">{new Date(tx.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }).toUpperCase()}</div>
                                        <div className="flex flex-col">
                                            <span className="text-[13px] font-black text-slate-900 uppercase tracking-wide group-hover:text-indigo-600 transition-colors">{tx.description}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">via {tx.accountId?.name || 'Main Ledger'}</span>
                                        </div>
                                    </div>
                                    <div className={`text-[13px] font-black tracking-tighter ${tx.type === 'Credit' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                        {tx.type === 'Credit' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Donor Analytics Column */}
                <div className="flex flex-col gap-8">
                    <div className="bg-[#1a212d] p-8 rounded-[48px] shadow-2xl flex flex-col items-center min-h-[500px]">
                        <div className="w-full flex items-center justify-between mb-10">
                            <h3 className="text-[11px] font-black text-white/40 uppercase tracking-[0.25em]">Donor Insights</h3>
                            <button className="w-9 h-9 bg-white/5 text-white/50 rounded-xl flex items-center justify-center hover:bg-white/10 transition-all">
                                <Filter size={16} />
                            </button>
                        </div>

                        <div className="relative w-full aspect-square max-w-[240px] mb-12">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={donorSummaryData}
                                        innerRadius={75}
                                        outerRadius={100}
                                        paddingAngle={8}
                                        dataKey="value"
                                        stroke="none"
                                        startAngle={90}
                                        endAngle={450}
                                    >
                                        {donorSummaryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-5xl font-black text-white tracking-tighter">{liveStats.donorInsights.total}</span>
                                <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mt-2">Total</span>
                            </div>
                        </div>

                        <div className="w-full space-y-3">
                            {donorSummaryData.map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/[0.05] rounded-3xl group hover:bg-white/[0.06] transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-[11px] font-black text-white/60 tracking-widest uppercase">{item.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-white font-black text-[14px]">
                                        {item.value}
                                        <ArrowUpRight size={14} className="text-white/20" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
