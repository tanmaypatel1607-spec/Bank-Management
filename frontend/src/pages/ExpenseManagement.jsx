import React, { useState, useEffect } from 'react';
import {
    TrendingDown,
    Plus,
    Clock,
    Wallet,
    FileText,
    Receipt,
    Search,
    Filter,
    Building2,
    RefreshCw,
    X,
    Save,
    Calendar,
    ChevronDown,
    Loader2,
    ArrowUpRight
} from 'lucide-react';
import axios from 'axios';
import { useTrust } from '../context/TrustContext';

const API_BASE_URL = 'http://localhost:4000';

const ExpenseManagement = () => {
    const { trusts, selectedTrustId, changeTrust } = useTrust();
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [stats, setStats] = useState({ total: 0, pending: 0, vouchers: 0 });
    
    const [formData, setFormData] = useState({
        trustId: '',
        category: 'Other',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        method: 'Bank Transfer',
        description: '',
        voucherNo: `EXP-${Math.floor(100000 + Math.random() * 900000)}`
    });

    const [searchTerm, setSearchTerm] = useState('');

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/transactions/read`);
            let expenseData = response.data.filter(t => t.referenceModel === 'Expense');
            
            // Apply Global Trust Filter
            if (selectedTrustId !== 'all') {
                expenseData = expenseData.filter(t => t.trustId?._id === selectedTrustId || t.trustId === selectedTrustId);
            }

            setExpenses(expenseData);
            
            const total = expenseData.reduce((sum, item) => sum + item.amount, 0);
            const pending = expenseData.filter(t => t.status === 'Pending').length;
            setStats({ total, pending, vouchers: expenseData.length });
        } catch (error) {
            console.error('Error fetching expenses:', error);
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

    const canAddExpense = React.useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Expense Management');
        return userModulePerms?.add === true;
    }, [userPermissions, userRole]);

    useEffect(() => {
        fetchExpenses();
    }, [selectedTrustId]);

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
                alert('No account found for this trust. Please record income or add a bank/cash account first.');
                return;
            }

            await axios.post(`${API_BASE_URL}/accounts/transaction`, {
                accountId,
                trustId: formData.trustId,
                type: 'Debit',
                amount: Number(formData.amount),
                description: formData.description || `Expense: ${formData.category}`,
                category: formData.category,
                referenceModel: 'Expense',
                date: formData.date,
                status: 'Completed'
            });
            
            setIsModalOpen(false);
            setFormData({ 
                trustId: selectedTrustId !== 'all' ? selectedTrustId : '', 
                category: 'Other', 
                amount: '', 
                date: new Date().toISOString().split('T')[0], 
                method: 'Bank Transfer',
                description: '',
                voucherNo: `EXP-${Math.floor(100000 + Math.random() * 900000)}`
            });
            fetchExpenses();
        } catch (error) {
            console.error('Error recording expense:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredExpenses = expenses.filter(exp => 
        (exp.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (exp.trustId?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {/* Record Expense Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-12">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[#2563eb] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
                                        <Receipt size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-[24px] font-black text-slate-900 leading-none mb-1">Record Expense</h2>
                                        <p className="text-[13px] font-bold text-slate-400">Record a new organizational expenditure.</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-full transition-all">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    {/* Trust Name */}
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

                                    {/* Expense Category */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Expense Category</label>
                                        <div className="relative">
                                            <select 
                                                value={formData.category}
                                                onChange={(e) => setFormData({...formData, category: e.target.value})}
                                                className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option>Other</option>
                                                <option>Office Supplies</option>
                                                <option>Utilities</option>
                                                <option>Travel</option>
                                                <option>Maintenance</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Amount */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Amount (₹)</label>
                                        <input 
                                            type="number" 
                                            required
                                            value={formData.amount}
                                            onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                            placeholder="0.00"
                                            className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none"
                                        />
                                    </div>

                                    {/* Date */}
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

                                    {/* Payment Method */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Method</label>
                                        <div className="relative">
                                            <select 
                                                value={formData.method}
                                                onChange={(e) => setFormData({...formData, method: e.target.value})}
                                                className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option>Bank Transfer</option>
                                                <option>Cash</option>
                                                <option>Cheque</option>
                                                <option>UPI</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Receipt/Voucher # */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Receipt / Voucher #</label>
                                        <input 
                                            type="text" 
                                            value={formData.voucherNo}
                                            readOnly
                                            className="w-full bg-[#f8fafc] border-none rounded-2xl px-5 py-4 text-[13px] font-bold text-slate-400 outline-none cursor-default"
                                        />
                                    </div>

                                    {/* Payment Details */}
                                    <div className="col-span-full space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Details / Notes</label>
                                        <textarea 
                                            rows="3"
                                            placeholder="Enter transaction reference or notes..."
                                            value={formData.description}
                                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                                            className="w-full bg-[#f8fafc] border-none rounded-3xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none resize-none"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-10 py-4 bg-slate-50 text-slate-600 font-black text-[14px] rounded-2xl hover:bg-slate-100 transition-all active:scale-95"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={submitting}
                                        className="flex items-center gap-3 px-10 py-4 bg-[#2563eb] text-white rounded-2xl font-black text-[14px] shadow-xl shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-50"
                                    >
                                        {submitting ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                                        Record Expense
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <div className="p-10 max-w-[1440px] mx-auto space-y-10 bg-[#fcfdfe] min-h-screen transform scale-[0.98] origin-top">
                {/* Header */}
                <div className="flex items-center justify-between bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-indigo-600 rounded-[20px] flex items-center justify-center shadow-xl shadow-indigo-100">
                            <TrendingDown className="text-white w-7 h-7" />
                        </div>
                        <div>
                            <h1 className="text-[28px] font-black text-slate-900 tracking-tight leading-none mb-1.5">
                                Expense <span className="text-indigo-600">Management</span>
                            </h1>
                            <p className="text-[13px] font-bold text-slate-400">Track, categorize and approve organizational expenditures.</p>
                        </div>
                    </div>
                    
                    {canAddExpense && (
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2.5 px-7 py-3.5 bg-[#2563eb] text-white text-[14px] font-black rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95"
                        >
                            <Plus size={20} /> Record Expense
                        </button>
                    )}
                </div>

                {/* Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 h-[180px] flex flex-col justify-center relative overflow-hidden group hover:shadow-xl transition-all duration-500">
                        <Wallet className="absolute right-[-20px] bottom-[-20px] text-slate-50 w-44 h-44 pointer-events-none" />
                        <div className="relative z-10 space-y-5">
                            <div className="w-12 h-12 bg-indigo-50 text-indigo-500 flex items-center justify-center border border-indigo-100/50 rounded-2xl shadow-inner">
                                <TrendingDown className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase mb-2">Total Expenses</p>
                                <h3 className="text-[36px] font-black text-slate-800 leading-none">₹{stats.total.toLocaleString()}</h3>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 h-[180px] flex flex-col justify-center relative overflow-hidden group hover:shadow-xl transition-all duration-500">
                        <Clock className="absolute right-[-20px] bottom-[-20px] text-slate-50 w-44 h-44 pointer-events-none" />
                        <div className="relative z-10 space-y-5">
                            <div className="w-12 h-12 bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-100/50 rounded-2xl shadow-inner">
                                <Clock className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase mb-2">Pending Approvals</p>
                                <h3 className="text-[36px] font-black text-slate-800 leading-none">{stats.pending}</h3>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 h-[180px] flex flex-col justify-center relative overflow-hidden group hover:shadow-xl transition-all duration-500">
                        <Receipt className="absolute right-[-20px] bottom-[-20px] text-slate-50 w-44 h-44 pointer-events-none" />
                        <div className="relative z-10 space-y-5">
                            <div className="w-12 h-12 bg-purple-50 text-purple-500 flex items-center justify-center border border-purple-100/50 rounded-2xl shadow-inner">
                                <FileText className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase mb-2">Total Vouchers</p>
                                <h3 className="text-[36px] font-black text-slate-800 leading-none">{stats.vouchers}</h3>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-5 p-4 bg-white border border-slate-100 rounded-[30px] shadow-sm">
                    <div className="flex-1 min-w-[300px] relative">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                            type="text"
                            placeholder="Search voucher, category, or notes..."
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
                        
                        <button onClick={fetchExpenses} className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-100 text-indigo-600 hover:bg-slate-50 transition-all active:scale-90">
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Ledger Table */}
                <div className="space-y-6">
                    <div className="text-[11px] font-black tracking-[0.2em] text-slate-400 uppercase ml-2">Found {filteredExpenses.length} Expenditures</div>
                    
                    <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden p-2">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-50">
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Voucher / Date</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Category</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Trust</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Amount</th>
                                    <th className="py-6 px-10 text-[11px] font-black text-slate-400 tracking-[0.2em] uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan="5" className="py-20 text-center font-bold text-slate-200">Loading records...</td></tr>
                                ) : filteredExpenses.length === 0 ? (
                                    <tr><td colSpan="5" className="py-20 text-center font-bold text-slate-200">No expenditures found.</td></tr>
                                ) : (
                                    filteredExpenses.map((exp, i) => (
                                        <tr key={exp._id} className="hover:bg-slate-50/50 transition-all group animate-in slide-in-from-top-2 fade-in">
                                            <td className="py-6 px-10">
                                                <div className="text-[15px] font-black text-[#2563eb] mb-1">EXP-{exp._id.slice(-6).toUpperCase()}</div>
                                                <div className="flex items-center gap-1.5 text-[12px] text-slate-400 font-bold tracking-tight">
                                                    <Calendar size={14} />
                                                    {new Date(exp.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </div>
                                            </td>
                                            <td className="py-6 px-10">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2 h-2 rounded-full ${exp.category === 'Office Supplies' ? 'bg-blue-500' : 'bg-indigo-400'}`}></div>
                                                    <span className="text-[14px] font-black text-slate-700">{exp.category}</span>
                                                </div>
                                            </td>
                                            <td className="py-6 px-10">
                                                <span className="text-[13px] text-slate-500 font-bold">{exp.trustId?.name || 'Main Office'}</span>
                                            </td>
                                            <td className="py-6 px-10">
                                                <span className="text-[20px] font-black text-slate-900 tracking-tighter">₹{exp.amount.toLocaleString()}</span>
                                            </td>
                                            <td className="py-6 px-10">
                                                <div className="flex items-center gap-2">
                                                    <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
                                                        exp.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                                                    }`}>
                                                        {exp.status || 'Paid'}
                                                    </span>
                                                </div>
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

export default ExpenseManagement;
