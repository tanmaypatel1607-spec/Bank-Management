import React, { useState, useEffect } from 'react';
import {
    Plus,
    TrendingUp,
    Wallet,
    DollarSign,
    Receipt,
    PieChart,
    ArrowUpRight,
    Search,
    Filter,
    Building2,
    RefreshCcw,
    Calendar,
    X,
    Save,
    Loader2
} from 'lucide-react';
import axios from 'axios';
import { useTrust } from '../context/TrustContext';

const API_BASE_URL = 'http://localhost:4000';

const Income = () => {
    const { trusts, selectedTrustId, changeTrust } = useTrust();
    const [incomes, setIncomes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [stats, setStats] = useState({ total: 0, count: 0, growth: '+12.5%' });

    const [formData, setFormData] = useState({
        trustId: '',
        category: 'Other',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
    });

    const [searchTerm, setSearchTerm] = useState('');

    const fetchIncomes = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/transactions/read`);
            let incomeData = response.data.filter(t => t.referenceModel === 'Income');
            
            // Apply Global Trust Filter
            if (selectedTrustId !== 'all') {
                incomeData = incomeData.filter(t => t.trustId?._id === selectedTrustId || t.trustId === selectedTrustId);
            }

            setIncomes(incomeData);
            
            const total = incomeData.reduce((sum, item) => sum + item.amount, 0);
            setStats(prev => ({ ...prev, total, count: incomeData.length }));
        } catch (error) {
            console.error('Error fetching income data:', error);
        } finally {
            setLoading(false);
        }
    };

    const userRole = localStorage.getItem('userRole');

    const [userPermissions, setUserPermissions] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('userPermissions') || '[]');
        } catch (e) {
            return [];
        }
    });

    useEffect(() => {
        const fetchLatestPermissions = async () => {
            if (!userRole || userRole === 'Super Admin') return;
            try {
                const response = await axios.get(`${API_BASE_URL}/roles/name/${userRole}`);
                if (response.data && response.data.permissions) {
                    setUserPermissions(response.data.permissions);
                    localStorage.setItem('userPermissions', JSON.stringify(response.data.permissions));
                }
            } catch (err) {
                console.error('Failed to fetch latest permissions:', err);
            }
        };
        fetchLatestPermissions();
    }, [userRole]);

    const canAddIncome = React.useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Income Management');
        return userModulePerms?.add === true;
    }, [userPermissions, userRole]);

    useEffect(() => {
        fetchIncomes();
    }, [selectedTrustId]); // Re-fetch or re-filter when global trust changes

    useEffect(() => {
        if (isModalOpen && selectedTrustId !== 'all') {
            setFormData(prev => ({ ...prev, trustId: selectedTrustId }));
        }
    }, [isModalOpen, selectedTrustId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const accRes = await axios.get(`${API_BASE_URL}/accounts/read?trustId=${formData.trustId}`);
            const accountId = accRes.data[0]?._id;

            if (!accountId) {
                alert('No account found for this trust. Please create a bank/cash account first.');
                return;
            }

            await axios.post(`${API_BASE_URL}/accounts/transaction`, {
                accountId,
                trustId: formData.trustId,
                type: 'Credit',
                amount: Number(formData.amount),
                description: formData.description || `Income: ${formData.category}`,
                category: formData.category,
                referenceModel: 'Income',
                date: formData.date
            });
            
            setIsModalOpen(false);
            setFormData({ trustId: selectedTrustId !== 'all' ? selectedTrustId : '', category: 'Other', amount: '', date: new Date().toISOString().split('T')[0], description: '' });
            fetchIncomes();
        } catch (error) {
            console.error('Error recording income:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const getSelectedTrustName = () => {
        if (selectedTrustId === 'all') return 'All Trusts';
        const trust = trusts.find(t => t._id === selectedTrustId);
        return trust ? trust.name : 'Unknown Trust';
    };

    const filteredTableData = incomes.filter(inc => 
        inc.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inc.trustId?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {/* Record Income Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[32px] w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-10">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[#4f46e5] rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                        <span className="text-xl font-black">₹</span>
                                    </div>
                                    <div>
                                        <h2 className="text-[22px] font-black text-slate-900 leading-none mb-1">Record Income</h2>
                                        <p className="text-[13px] font-bold text-slate-400">Enter transaction details below.</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-full transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trust Name</label>
                                        <div className="relative">
                                            <select 
                                                required
                                                value={formData.trustId}
                                                onChange={(e) => setFormData({...formData, trustId: e.target.value})}
                                                className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="">Select Trust</option>
                                                {trusts.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                            </select>
                                            <Building2 size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Income Category</label>
                                        <div className="relative">
                                            <select 
                                                value={formData.category}
                                                onChange={(e) => setFormData({...formData, category: e.target.value})}
                                                className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option>Other</option>
                                                <option>Rent</option>
                                                <option>Service Fee</option>
                                                <option>Interest</option>
                                            </select>
                                            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center">
                                                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Amount (₹)</label>
                                        <input 
                                            type="number" 
                                            required
                                            value={formData.amount}
                                            onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                            placeholder="0.00"
                                            className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none placeholder:text-slate-300"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date</label>
                                        <div className="relative">
                                            <input 
                                                type="date" 
                                                required
                                                value={formData.date}
                                                onChange={(e) => setFormData({...formData, date: e.target.value})}
                                                className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none"
                                            />
                                            <Calendar size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    <div className="col-span-full space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description / Details</label>
                                        <textarea 
                                            value={formData.description}
                                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                                            placeholder="Enter additional details..."
                                            rows="4"
                                            className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none resize-none placeholder:text-slate-300"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4">
                                    <button 
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-10 py-4 bg-slate-50 text-slate-600 font-black text-[13px] rounded-2xl hover:bg-slate-100 transition-all active:scale-95"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit"
                                        disabled={submitting}
                                        className="flex items-center gap-3 px-10 py-4 bg-[#4f46e5] text-white rounded-2xl font-black text-[13px] shadow-xl shadow-indigo-100 hover:bg-[#4338ca] hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-50"
                                    >
                                        {submitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                        Save Record
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <div className="p-10 max-w-[1440px] mx-auto min-h-screen space-y-10 bg-[#fcfdfe] transform scale-[0.98] origin-top">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-indigo-600 rounded-[18px] flex items-center justify-center shadow-xl shadow-indigo-600/20">
                        <TrendingUp className="text-white w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-[28px] font-black tracking-tight leading-none mb-1">
                            <span className="text-slate-900">Income </span>
                            <span className="text-indigo-600">Management</span>
                        </h1>
                        <p className="text-[13px] font-bold text-slate-400">Comprehensive tracking of all organizational revenue streams.</p>
                    </div>
                    
                    {canAddIncome && (
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white px-7 py-3.5 rounded-2xl text-[14px] font-black transition-all shadow-xl shadow-indigo-100 active:scale-95 ml-auto"
                        >
                            <Plus size={20} /> Record Income
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500 h-[180px] flex flex-col justify-between">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-indigo-50 rounded-[18px] flex items-center justify-center text-indigo-600 shadow-inner">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-5 mb-1.5">Total Revenue</h3>
                            <div className="text-[36px] font-black text-slate-900 tracking-tighter leading-none">₹{stats.total.toLocaleString()}</div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-bl-[80px] -mr-8 -mt-8"></div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500 h-[180px] flex flex-col justify-between">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-emerald-50 rounded-[18px] flex items-center justify-center text-emerald-600 shadow-inner">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-5 mb-1.5">Total Transactions</h3>
                            <div className="text-[36px] font-black text-slate-900 tracking-tighter leading-none">{stats.count}</div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/20 rounded-bl-[80px] -mr-8 -mt-8"></div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500 h-[180px] flex flex-col justify-between">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-amber-50 rounded-[18px] flex items-center justify-center text-amber-500 shadow-inner">
                                <PieChart className="w-6 h-6" />
                            </div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-5 mb-1.5">Revenue Growth</h3>
                            <div className="flex items-center gap-2">
                                <div className="text-[36px] font-black text-emerald-500 tracking-tighter leading-none">{stats.growth}</div>
                                <ArrowUpRight className="w-8 h-8 text-emerald-500 stroke-[3]" />
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50/20 rounded-bl-[80px] -mr-8 -mt-8"></div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 p-4 bg-white border border-slate-100 rounded-[30px] shadow-sm">
                    <div className="flex-1 min-w-[300px] relative">
                         <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                         <input 
                             type="text" 
                             placeholder="Search receipt, category or details..." 
                             className="w-full bg-slate-50 border-none rounded-2xl pl-14 pr-6 py-4 text-[14px] font-bold text-slate-600 outline-none" 
                             value={searchTerm}
                             onChange={(e) => setSearchTerm(e.target.value)}
                         />
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <select className="appearance-none bg-white border border-slate-100 rounded-2xl pl-6 pr-12 py-3.5 text-[13px] font-black text-slate-600 outline-none cursor-pointer">
                                <option>All Categories</option>
                            </select>
                            <Filter size={14} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                        
                        <div className="relative">
                            <select 
                                value={selectedTrustId}
                                onChange={(e) => changeTrust(e.target.value)}
                                className="appearance-none bg-white border border-slate-100 rounded-2xl pl-6 pr-12 py-3.5 text-[13px] font-black text-slate-600 outline-none cursor-pointer min-w-[240px]"
                            >
                                <option value="all">All Trusts</option>
                                {trusts.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                            </select>
                            <Building2 size={14} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>

                        <button onClick={() => {setSearchTerm(''); changeTrust('all');}} className="px-6 py-3.5 text-[13px] font-black text-slate-400 hover:text-indigo-600 transition-colors">Reset</button>
                        
                        <button onClick={fetchIncomes} className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-100 text-indigo-600 hover:bg-slate-50 transition-all active:scale-90">
                            <RefreshCcw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="text-[11px] font-black tracking-[0.2em] text-slate-400 uppercase ml-2">Found {filteredTableData.length} Results</div>
                    
                    <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden p-2">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-50">
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Receipt / Date</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Category</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Trust</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Amount</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan="5" className="py-20 text-center font-bold text-slate-300">Loading records...</td></tr>
                                ) : filteredTableData.length === 0 ? (
                                    <tr><td colSpan="5" className="py-20 text-center font-bold text-slate-300">No income records found for this trust.</td></tr>
                                ) : (
                                    filteredTableData.map((inc, i) => (
                                        <tr key={inc._id} className="hover:bg-slate-50/50 transition-all group animate-in slide-in-from-top-2 fade-in">
                                            <td className="py-6 px-10">
                                                <div className="text-[15px] font-black text-indigo-600 mb-1">INC-{inc._id.slice(-6).toUpperCase()}</div>
                                                <div className="flex items-center gap-1.5 text-[12px] text-slate-400 font-bold tracking-tight">
                                                    <Calendar size={14} />
                                                    {new Date(inc.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </div>
                                            </td>
                                            <td className="py-6 px-10">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2 h-2 rounded-full ${inc.category === 'Rent' ? 'bg-amber-500' : 'bg-indigo-400'}`}></div>
                                                    <span className="text-[14px] font-black text-slate-700">{inc.category}</span>
                                                </div>
                                            </td>
                                            <td className="py-6 px-10">
                                                <span className="text-[13px] text-slate-500 font-bold">{inc.trustId?.name || inc.trustId || 'N/A'}</span>
                                            </td>
                                            <td className="py-6 px-10">
                                                <span className="text-[20px] font-black text-slate-900 tracking-tighter">₹{inc.amount.toLocaleString()}</span>
                                            </td>
                                            <td className="py-6 px-10">
                                                <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100/50">
                                                    Received
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Income;
